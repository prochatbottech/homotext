import asyncio
import glob
import ipaddress
import os
import random
import re
import sqlite3
import time
import uuid
from contextlib import asynccontextmanager
from typing import Literal

import httpx

from fastapi import FastAPI, HTTPException, Request, Header, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse, PlainTextResponse, JSONResponse
from pydantic import BaseModel, Field
from lib.yandexgpt import STYLES, DEFAULT_STYLE, humanize
from lib.alerts import alert_error
from lib.core import (
    get_usage,
    get_balance,
    humanize_for_user,
    run_tool_for_user,
    credit_tokens,
    attempt_kind,
    ensure_free_budget,
    has_active_subscription,
    has_pro_access,
    has_social_login,
    LimitExceeded,
    FreeTierPaused,
    SocialLoginRequired,
    SubscriptionRequired,
    TextTooLong,
)
from lib.database import get_db, init_db
from lib.disposable_email import is_disposable
from lib.config import (
    FREE_LIMIT,
    FREE_TEXT_LIMIT,
    PAID_TEXT_LIMIT,
    TOOLS,
    PREVIEW_RATE_LIMIT,
    FREE_TIER_REQUIRES_SOCIAL,
    ALL_PACKS,
    TOKEN_PACKS,
    PRO_TOKENS,
    BOT_TOKEN,
    ADMIN_KEY,
    AFFILIATE_BUYER_DISCOUNT,
    INTERNATIONAL_PACKS,
    ROBOKASSA_IP_NETWORKS,
    VK_APP_ID,
    VK_CLIENT_SECRET,
    PRO_PLUS_MONTHLY_CHARS,
    pack_price_rub,
    robokassa_configured,
)
from lib.yookassa_client import create_payment, handle_webhook, RECURRING_ENABLED
from lib import robokassa_client
from lib import humantext_rules
from lib.orders import reserve_order, mark_order_created, mark_order_paid
from lib import quota
from lib import pro_plus
from lib.auth import hash_password, verify_password, new_session_token, new_api_key, hash_api_key, verify_telegram_auth, verify_telegram_init_data, verify_vk_launch_params
from lib.users import (
    get_user_id_from_token,
    get_user_id_from_api_key,
    get_user,
    get_or_create_user_by_telegram,
    attach_yandex,
    register_by_yandex,
    login_by_yandex,
    attach_google,
    register_by_google,
    login_by_google,
    attach_vk,
    register_by_vk,
    login_by_vk,
    apply_referral,
    get_referred_by,
    generate_referral_code,
    merge_users,
)
from lib.yandex_oauth import build_authorize_url, fetch_yandex_profile, yandex_configured
from lib.google_oauth import (
    build_authorize_url as build_google_authorize_url,
    fetch_google_profile,
    google_configured,
)
from lib.email import send_verification_code

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield

app = FastAPI(title="HomoText API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def _classify_error(exc: Exception) -> tuple[str, str]:
    """Вид ошибки для алерта: (ключ подавления, человеческий заголовок)."""
    if isinstance(exc, (httpx.TimeoutException, asyncio.TimeoutError, TimeoutError)):
        return "model-timeout", "Нейросеть не ответила вовремя (таймаут)"
    if isinstance(exc, httpx.HTTPError):
        return "model-http", "Нейросеть вернула ошибку"
    name = type(exc).__name__
    if name in ("ForbiddenError", "UnauthorizedError", "BadRequestError", "APIError"):
        return "payment", "Платёжный провайдер отказал"
    return "api-500", "Необработанная ошибка API"


@app.exception_handler(Exception)
async def unhandled_error_handler(request: Request, exc: Exception):
    """Необработанные исключения: клиенту — понятный JSON, владельцу — алерт.

    Раньше FastAPI отдавал plain-text «Internal Server Error»: фронт не мог
    разобрать тело (в WebKit это вылезало как «The string did not match the
    expected pattern»), а владелец узнавал о сбое только из журнала.
    """
    kind, title = _classify_error(exc)
    path = request.url.path
    print(
        f"[error] {request.method} {path} -> {type(exc).__name__}: {exc}",
        flush=True,
    )
    await alert_error(
        kind,
        f"{title}\n{request.method} {path}\n{type(exc).__name__}: {str(exc)[:300]}",
    )
    return JSONResponse(
        status_code=500,
        content={"detail": "Внутренняя ошибка сервера. Мы уже знаем о проблеме."},
    )


@app.middleware("http")
async def alert_on_server_error(request: Request, call_next):
    """Алерт на 5xx, который отдал сам обработчик (HTTPException 5xx).

    Необработанные исключения до этой middleware не доходят — их ловит
    unhandled_error_handler и алертит сам, поэтому двойных сообщений нет
    (явные алерты выставляют request.state.alerted).
    """
    response = await call_next(request)
    if response.status_code >= 500 and not getattr(request.state, "alerted", False):
        await alert_error(
            "api-5xx", f"HTTP {response.status_code}\n{request.method} {request.url.path}"
        )
    return response


async def touch_last_seen(db, user_id: str) -> None:
    """Отметить заход в приложение (не чаще раза в 10 минут)."""
    try:
        await db.execute(
            "UPDATE users SET last_seen = CURRENT_TIMESTAMP "
            "WHERE id = ? AND (last_seen IS NULL OR last_seen < datetime('now','-10 minutes'))",
            (user_id,),
        )
        await db.commit()
    except Exception:
        pass


async def require_user_id(request: Request, db) -> str:
    """Требовать вход: очеловечивание доступно только зарегистрированным.

    Бесплатные попытки начисляются аккаунту, поэтому анонимного пути нет:
    иначе лимит обходится очисткой localStorage в браузере.
    """
    auth = request.headers.get("authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Войдите, чтобы очеловечить текст")
    token = auth[7:].strip()
    user_id = await get_user_id_from_token(db, token)
    if not user_id:
        # Долгоживущий API-ключ (MCP и внешние клиенты) — тот же пользователь.
        user_id = await get_user_id_from_api_key(db, token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Сессия недействительна")
    await touch_last_seen(db, user_id)
    return user_id


class HumanizeRequest(BaseModel):
    # Верхняя граница — платный лимит; бесплатная попытка ограничена ниже,
    # и это проверяет run_tool_for_user, потому что зависит от истории расхода.
    # Минимальную длину на стороне API держим мягкой: у generate «текст» — это
    # короткая тема/промпт, а строгую проверку (10+ знаков) делает клиент.
    text: str = Field(..., min_length=1, max_length=PAID_TEXT_LIMIT)
    style: str = DEFAULT_STYLE
    extra_instruction: str | None = Field(None, max_length=500)
    # Инструмент текстовой студии. humanize — по умолчанию (бесплатный тир),
    # остальные доступны только при балансе токенов.
    tool: str = "humanize"
    # Тема/промпт для generate (для остальных инструментов игнорируется).
    topic: str | None = Field(None, max_length=2000)
    # Дисциплина текста (для стилометрических правил). None — авто-детект.
    discipline: str | None = None


class HumanizeResponse(BaseModel):
    humanized: str
    changes_made: int
    tokens_used: int
    free_remaining: int | None = None
    tokens_balance: int | None = None
    tool: str = "humanize"
    # Структурированные поля инструментов (paraphrase — changes, detect — score/reasons,
    # grammar — issues).
    changes: list[dict] | None = None
    score: float | None = None
    reasons: list[str] | None = None
    issues: list[dict] | None = None


class PreviewRequest(BaseModel):
    # Анонимный teaser ограничен бесплатным лимитом знаков — показать качество
    # на абзаце, не отдавая полноценную обработку без входа.
    text: str = Field(..., min_length=10, max_length=FREE_TEXT_LIMIT)
    style: str = DEFAULT_STYLE
    extra_instruction: str | None = Field(None, max_length=500)


class RevealPreviewRequest(BaseModel):
    preview_id: str


class RegisterRequest(BaseModel):
    email: str
    password: str = Field(..., min_length=6, max_length=128)
    ref: str | None = None


class LoginRequest(BaseModel):
    email: str
    password: str


class LinkTelegramRequest(BaseModel):
    auth_data: dict


class TelegramAuthRequest(BaseModel):
    auth_data: dict
    ref: str | None = None


class MiniAppAuthRequest(BaseModel):
    init_data: str = Field(..., min_length=10)


class MiniAppLinkRequest(BaseModel):
    init_data: str = Field(..., min_length=10)
    email: str
    password: str = Field(..., min_length=6, max_length=128)


class MiniAppRegisterRequest(MiniAppLinkRequest):
    pass


class VerifyEmailRequest(BaseModel):
    email: str
    code: str


class ResendCodeRequest(BaseModel):
    email: str


class YandexAuthRequest(BaseModel):
    code: str
    mode: Literal["login", "register"] = "login"
    ref: str | None = None


class LinkYandexRequest(BaseModel):
    code: str


class GoogleAuthRequest(BaseModel):
    code: str
    mode: Literal["login", "register"] = "login"
    ref: str | None = None


class LinkGoogleRequest(BaseModel):
    code: str


class CreatePaymentRequest(BaseModel):
    pack: str = "pro"
    return_url: str = "https://homotext.ru"
    # "RUB" → ЮKassa (РФ), "USD" → Robokassa (международные, разово)
    currency: str = "RUB"
    culture: str = "ru"


class CreatePaymentResponse(BaseModel):
    payment_url: str


class PayoutRequest(BaseModel):
    user_id: str


class SetAdminRequest(BaseModel):
    user_id: str
    is_admin: bool


class GrantProRequest(BaseModel):
    user_id: str
    days: int = Field(default=30, ge=1, le=365)


class ProPlusHumanizeRequest(BaseModel):
    text: str


class GrantProPlusRequest(BaseModel):
    user_id: str
    monthly_limit: int = Field(default=250_000, ge=0)
    addon_balance: int = Field(default=0, ge=0)
    days: int = Field(default=30, ge=1, le=365)


EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

AVATAR_DIR = "/opt/homotext/uploads/avatars"
AVATAR_ALLOWED_EXTS = {"jpg", "jpeg", "png", "webp"}
AVATAR_MAX_SIZE = 2 * 1024 * 1024


def user_payload(row, balance: int) -> dict:
    return {
        "user_id": row["id"],
        "email": row["email"],
        "telegram_id": row["telegram_id"],
        "username": row["username"],
        "first_name": row["first_name"],
        "tokens_balance": balance,
        "referred": bool(row["referred_by"]),
        "avatar_url": row["avatar_url"] or "",
        "yandex_id": row["yandex_id"] or "",
        "google_id": row["google_id"] or "",
        "vk_id": row["vk_id"] or "",
        "is_admin": bool(row["is_admin"]),
    }


def require_admin(admin_key: str | None):
    if not ADMIN_KEY:
        raise HTTPException(status_code=503, detail="Админ-ключ не настроен")
    if not admin_key or admin_key != ADMIN_KEY:
        raise HTTPException(status_code=401, detail="Нет доступа")


async def require_admin_session(db, authorization: str | None) -> str:
    """Проверить, что запрос от администратора (по сессии). Возвращает user_id админа."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется вход")
    user_id = await get_user_id_from_token(db, authorization[7:].strip())
    if not user_id:
        raise HTTPException(status_code=401, detail="Сессия недействительна")
    row = await get_user(db, user_id)
    if not row or not row["is_admin"]:
        raise HTTPException(status_code=403, detail="Нет прав администратора")
    return user_id


@app.get("/")
def root():
    return {"service": "HomoText API", "status": "ok"}


@app.get("/api/packs")
def api_packs():
    return ALL_PACKS


@app.post("/api/register")
async def api_register(req: RegisterRequest):
    email = req.email.strip().lower()
    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=400, detail="Некорректный email")
    if is_disposable(email):
        raise HTTPException(
            status_code=400,
            detail="Одноразовые почты не принимаются — укажите постоянный email.",
        )
    db = await get_db()
    try:
        cursor = await db.execute("SELECT id, email_verified FROM users WHERE email = ?", (email,))
        existing = await cursor.fetchone()
        if existing and existing["email_verified"]:
            raise HTTPException(status_code=409, detail="Такой email уже зарегистрирован")

        if existing:
            user_id = existing["id"]
            await db.execute(
                "UPDATE users SET password_hash = ? WHERE id = ?",
                (hash_password(req.password), user_id),
            )
        else:
            user_id = str(uuid.uuid4())
            await db.execute(
                "INSERT INTO users (id, email, password_hash, referral_code) VALUES (?, ?, ?, ?)",
                (user_id, email, hash_password(req.password), generate_referral_code()),
            )
            await db.execute(
                "INSERT OR IGNORE INTO subscriptions (user_id) VALUES (?)", (user_id,)
            )
            await apply_referral(db, user_id, req.ref)

        code = f"{random.randrange(0, 1000000):06d}"
        await db.execute(
            "INSERT OR REPLACE INTO verification_codes (email, code, expires_at) VALUES (?, ?, datetime('now', '+10 minutes'))",
            (email, code),
        )
        await db.commit()

        await asyncio.to_thread(send_verification_code, email, code)
        return {"ok": True, "message": "Код подтверждения отправлен на email"}
    finally:
        await db.close()


@app.post("/api/resend-code")
async def api_resend_code(req: ResendCodeRequest):
    email = req.email.strip().lower()
    db = await get_db()
    try:
        cursor = await db.execute("SELECT id, email_verified FROM users WHERE email = ?", (email,))
        row = await cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Пользователь не найден")
        if row["email_verified"]:
            raise HTTPException(status_code=400, detail="Email уже подтверждён")

        code = f"{random.randrange(0, 1000000):06d}"
        await db.execute(
            "INSERT OR REPLACE INTO verification_codes (email, code, expires_at) VALUES (?, ?, datetime('now', '+10 minutes'))",
            (email, code),
        )
        await db.commit()
        await asyncio.to_thread(send_verification_code, email, code)
        return {"ok": True, "message": "Код отправлен повторно"}
    finally:
        await db.close()


@app.post("/api/verify-email")
async def api_verify_email(req: VerifyEmailRequest):
    email = req.email.strip().lower()
    code = req.code.strip()
    db = await get_db()
    try:
        cursor = await db.execute(
            "SELECT code FROM verification_codes WHERE email = ? AND expires_at > CURRENT_TIMESTAMP",
            (email,),
        )
        row = await cursor.fetchone()
        if not row or row["code"] != code:
            raise HTTPException(status_code=400, detail="Неверный или просроченный код")

        cursor = await db.execute("SELECT id FROM users WHERE email = ?", (email,))
        user_row = await cursor.fetchone()
        if not user_row:
            raise HTTPException(status_code=404, detail="Пользователь не найден")

        await db.execute("UPDATE users SET email_verified = 1 WHERE id = ?", (user_row["id"],))
        await db.execute("DELETE FROM verification_codes WHERE email = ?", (email,))

        token = new_session_token()
        await db.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+30 days'))",
            (token, user_row["id"]),
        )
        await db.commit()

        user = await get_user(db, user_row["id"])
        balance = await get_balance(db, user_row["id"])
        return {"token": token, "user": user_payload(user, balance)}
    finally:
        await db.close()


@app.post("/api/telegram-auth")
async def api_telegram_auth(req: TelegramAuthRequest):
    telegram_id = str(req.auth_data.get("id", "")).strip()
    if not telegram_id:
        raise HTTPException(status_code=400, detail="Нет telegram id в данных авторизации")
    if not verify_telegram_auth(req.auth_data, BOT_TOKEN):
        raise HTTPException(status_code=400, detail="Подпись Telegram не прошла проверку")

    db = await get_db()
    try:
        user_id = await get_or_create_user_by_telegram(
            db,
            telegram_id,
            req.auth_data.get("username", "") or "",
            req.auth_data.get("first_name", "") or "",
            req.ref,
        )
        token = new_session_token()
        await db.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+30 days'))",
            (token, user_id),
        )
        await db.commit()

        user = await get_user(db, user_id)
        balance = await get_balance(db, user_id)
        return {"token": token, "user": user_payload(user, balance)}
    finally:
        await db.close()


@app.get("/api/yandex-auth/start")
def api_yandex_auth_start(state: str = ""):
    """Редирект на страницу согласия Яндекса (используется попапом входа)."""
    if not yandex_configured():
        raise HTTPException(status_code=503, detail="Вход через Яндекс не настроен")
    return RedirectResponse(build_authorize_url(state))


async def _yandex_profile(code: str) -> tuple[str, str, str]:
    """Обменять код на профиль. Возвращает (yandex_id, email, first_name)."""
    try:
        profile = await fetch_yandex_profile(code.strip())
    except Exception:
        raise HTTPException(status_code=400, detail="Яндекс не подтвердил вход")

    yandex_id = str(profile.get("id", "")).strip()
    if not yandex_id:
        raise HTTPException(status_code=400, detail="В профиле Яндекса нет id")

    email = (profile.get("default_email") or "").strip()
    first_name = (profile.get("first_name") or profile.get("real_name") or "").strip()
    return yandex_id, email, first_name


@app.post("/api/yandex-auth")
async def api_yandex_auth(req: YandexAuthRequest):
    """Вход (mode=login) или регистрация (mode=register) через Яндекс.

    login никогда не создаёт аккаунт: нет совпадения по yandex_id или email → 404.
    register при совпадении email привязывает Яндекс к существующему аккаунту.
    """
    if not yandex_configured():
        raise HTTPException(status_code=503, detail="Вход через Яндекс не настроен")

    yandex_id, email, first_name = await _yandex_profile(req.code)

    db = await get_db()
    try:
        user_id = await login_by_yandex(db, yandex_id, email, first_name)

        if user_id is None:
            if req.mode == "login":
                raise HTTPException(
                    status_code=404, detail="Аккаунт не найден — зарегистрируйтесь"
                )
            # Реферальный код учитываем только при регистрации.
            user_id = await register_by_yandex(db, yandex_id, email, first_name, req.ref)

        token = new_session_token()
        await db.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+30 days'))",
            (token, user_id),
        )
        await db.commit()

        user = await get_user(db, user_id)
        balance = await get_balance(db, user_id)
        return {"token": token, "user": user_payload(user, balance)}
    except sqlite3.IntegrityError:
        # Гонка: параллельный запрос успел привязать этот yandex_id или email.
        await db.rollback()
        if req.mode == "register":
            user_id = await login_by_yandex(db, yandex_id, email, first_name)
            if user_id:
                token = new_session_token()
                await db.execute(
                    "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+30 days'))",
                    (token, user_id),
                )
                await db.commit()
                user = await get_user(db, user_id)
                balance = await get_balance(db, user_id)
                return {"token": token, "user": user_payload(user, balance)}
        raise HTTPException(
            status_code=409, detail="Этот Яндекс уже привязан к другому аккаунту"
        )
    finally:
        await db.close()


def _tg_user_fields(user: dict) -> tuple[str, str, str]:
    return (
        str(user.get("id", "")).strip(),
        user.get("username", "") or "",
        user.get("first_name", "") or "",
    )


@app.post("/api/miniapp-auth")
async def api_miniapp_auth(req: MiniAppAuthRequest):
    """Авто-вход из Telegram Mini App по подписанному initData."""
    user = verify_telegram_init_data(req.init_data, BOT_TOKEN)
    if not user:
        raise HTTPException(status_code=401, detail="Подпись Telegram не прошла проверку")
    telegram_id, username, first_name = _tg_user_fields(user)

    db = await get_db()
    try:
        user_id = await get_or_create_user_by_telegram(db, telegram_id, username, first_name)
        token = new_session_token()
        await db.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+30 days'))",
            (token, user_id),
        )
        await db.commit()

        u = await get_user(db, user_id)
        balance = await get_balance(db, user_id)
        return {"token": token, "user": user_payload(u, balance)}
    finally:
        await db.close()


@app.post("/api/miniapp-link")
async def api_miniapp_link(req: MiniAppLinkRequest):
    """Связать аккаунт сайта (email+пароль) с Telegram-аккаунтом из Mini App."""
    user = verify_telegram_init_data(req.init_data, BOT_TOKEN)
    if not user:
        raise HTTPException(status_code=401, detail="Подпись Telegram не прошла проверку")
    telegram_id, username, first_name = _tg_user_fields(user)

    email = req.email.strip().lower()
    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=400, detail="Некорректный email")

    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM users WHERE email = ?", (email,))
        row = await cursor.fetchone()
        if not row or not row["password_hash"] or not verify_password(req.password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Неверный email или пароль")
        # email_verified не проверяем: знание пароля доказывает владение аккаунтом

        # telegram_id занят другим аккаунтом? -> слить его В email-аккаунт (email выживает)
        cursor = await db.execute("SELECT id FROM users WHERE telegram_id = ?", (telegram_id,))
        tg_row = await cursor.fetchone()
        if tg_row and tg_row["id"] != row["id"]:
            await merge_users(db, row["id"], tg_row["id"])

        await db.execute(
            "UPDATE users SET telegram_id = ?, username = ?, first_name = ? WHERE id = ?",
            (telegram_id, username, first_name, row["id"]),
        )
        token = new_session_token()
        await db.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+30 days'))",
            (token, row["id"]),
        )
        await db.commit()

        u = await get_user(db, row["id"])
        balance = await get_balance(db, row["id"])
        return {"token": token, "user": user_payload(u, balance)}
    finally:
        await db.close()


@app.post("/api/miniapp-register")
async def api_miniapp_register(req: MiniAppRegisterRequest):
    """Создать аккаунт сайта из Mini App и сразу привязать Telegram (email_verified=0, верификация позже)."""
    user = verify_telegram_init_data(req.init_data, BOT_TOKEN)
    if not user:
        raise HTTPException(status_code=401, detail="Подпись Telegram не прошла проверку")
    telegram_id, username, first_name = _tg_user_fields(user)

    email = req.email.strip().lower()
    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=400, detail="Некорректный email")

    db = await get_db()
    try:
        cursor = await db.execute("SELECT id, email_verified FROM users WHERE email = ?", (email,))
        existing = await cursor.fetchone()
        if existing and existing["email_verified"]:
            raise HTTPException(status_code=409, detail="Такой email уже зарегистрирован")

        if existing:
            # незавершённая регистрация: забираем аккаунт (как в /api/register)
            user_id = existing["id"]
            await db.execute(
                "UPDATE users SET password_hash = ? WHERE id = ?",
                (hash_password(req.password), user_id),
            )
        else:
            user_id = str(uuid.uuid4())
            # telegram_id здесь НЕ пишем: он может быть занят tg-only аккаунтом
            # (юзер раньше писал боту) — запишем после merge ниже (UNIQUE constraint)
            await db.execute(
                "INSERT INTO users (id, email, password_hash, email_verified, referral_code) VALUES (?, ?, ?, 0, ?)",
                (user_id, email, hash_password(req.password), generate_referral_code()),
            )
            await db.execute("INSERT OR IGNORE INTO subscriptions (user_id) VALUES (?)", (user_id,))

        # telegram_id мог быть занят tg-only аккаунтом (юзер раньше писал боту) -> слить в email-аккаунт
        cursor = await db.execute("SELECT id FROM users WHERE telegram_id = ?", (telegram_id,))
        tg_row = await cursor.fetchone()
        if tg_row and tg_row["id"] != user_id:
            await merge_users(db, user_id, tg_row["id"])
            await db.execute(
                "UPDATE users SET telegram_id = ?, username = ?, first_name = ? WHERE id = ?",
                (telegram_id, username, first_name, user_id),
            )

        token = new_session_token()
        await db.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+30 days'))",
            (token, user_id),
        )
        await db.commit()

        u = await get_user(db, user_id)
        balance = await get_balance(db, user_id)
        return {"token": token, "user": user_payload(u, balance)}
    finally:
        await db.close()


class VkLaunchRequest(BaseModel):
    """Сырая query-строка launch-параметров VK (vk_app_id/vk_user_id/vk_ts/sign)."""
    launch_params: str


class VkLinkRequest(BaseModel):
    """Вход в существующий аккаунт сайта из VK Mini App (email+пароль)."""
    launch_params: str
    email: str
    password: str = Field(..., min_length=6, max_length=128)


@app.post("/api/vk-auth")
async def api_vk_auth(req: VkLaunchRequest):
    """Вход в VK Mini App по launch-параметрам (silent, внутри ВКонтакте)."""
    if not VK_CLIENT_SECRET:
        raise HTTPException(status_code=503, detail="Вход через VK не настроен")
    launch = verify_vk_launch_params(req.launch_params, VK_CLIENT_SECRET)
    if not launch:
        # Диагностика в journal: какие ключи реально пришли (значения/секрет не пишем).
        keys = sorted({c.split("=", 1)[0] for c in req.launch_params.lstrip("?").split("&") if c})
        print(f"[vk-auth] bad sign, keys={keys}", flush=True)
        raise HTTPException(status_code=401, detail="Неверная подпись launch-параметров")
    vk_id = str(launch["vk_user_id"])

    db = await get_db()
    try:
        user_id = await login_by_vk(db, vk_id)
        if user_id is None:
            try:
                user_id = await register_by_vk(db, vk_id)
                await db.commit()
            except sqlite3.IntegrityError:
                await db.rollback()
                user_id = await login_by_vk(db, vk_id)
                if user_id is None:
                    raise HTTPException(status_code=500, detail="Не удалось создать аккаунт VK")

        token = new_session_token()
        await db.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+30 days'))",
            (token, user_id),
        )
        await db.commit()

        user = await get_user(db, user_id)
        balance = await get_balance(db, user_id)
        return {"token": token, "user": user_payload(user, balance)}
    finally:
        await db.close()


@app.post("/api/vk-link")
async def api_vk_link(req: VkLaunchRequest, authorization: str | None = Header(default=None)):
    """Привязать VK к текущему аккаунту (для вошедших по email/Telegram)."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется вход")
    if not VK_CLIENT_SECRET:
        raise HTTPException(status_code=503, detail="Вход через VK не настроен")
    launch = verify_vk_launch_params(req.launch_params, VK_CLIENT_SECRET)
    if not launch:
        # Диагностика в journal: какие ключи реально пришли (значения/секрет не пишем).
        keys = sorted({c.split("=", 1)[0] for c in req.launch_params.lstrip("?").split("&") if c})
        print(f"[vk-auth] bad sign, keys={keys}", flush=True)
        raise HTTPException(status_code=401, detail="Неверная подпись launch-параметров")
    vk_id = str(launch["vk_user_id"])

    db = await get_db()
    try:
        user_id = await get_user_id_from_token(db, authorization[7:].strip())
        if not user_id:
            raise HTTPException(status_code=401, detail="Сессия недействительна")

        # VK уже привязан к другому аккаунту — сливаем в текущий.
        cursor = await db.execute("SELECT id FROM users WHERE vk_id = ?", (vk_id,))
        row = await cursor.fetchone()
        if row and row["id"] != user_id:
            await merge_users(db, user_id, row["id"])

        await attach_vk(db, user_id, vk_id, overwrite=True)
        await db.commit()

        user = await get_user(db, user_id)
        balance = await get_balance(db, user_id)
        return user_payload(user, balance)
    finally:
        await db.close()


@app.post("/api/vk-link-account")
async def api_vk_link_account(req: VkLinkRequest):
    """Войти в аккаунт сайта (email+пароль) из VK Mini App и привязать к нему VK.

    Нужно, когда человек уже платит на сайте: VK-вход иначе создаёт отдельный
    бесплатный аккаунт по vk_id, и подписка «не видна».
    """
    launch = verify_vk_launch_params(req.launch_params, VK_CLIENT_SECRET)
    if not launch:
        raise HTTPException(status_code=401, detail="Неверная подпись launch-параметров")
    vk_id = str(launch["vk_user_id"])

    email = req.email.strip().lower()
    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=400, detail="Некорректный email")

    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM users WHERE email = ?", (email,))
        row = await cursor.fetchone()
        if not row or not row["password_hash"] or not verify_password(req.password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Неверный email или пароль")

        # vk_id занят отдельным аккаунтом? -> слить его В email-аккаунт (email выживает)
        cursor = await db.execute("SELECT id FROM users WHERE vk_id = ?", (vk_id,))
        vk_row = await cursor.fetchone()
        if vk_row and vk_row["id"] != row["id"]:
            await db.execute("UPDATE users SET vk_id = NULL WHERE id = ?", (vk_row["id"],))
            await merge_users(db, row["id"], vk_row["id"])

        await attach_vk(db, row["id"], vk_id, overwrite=True)
        token = new_session_token()
        await db.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+30 days'))",
            (token, row["id"]),
        )
        await db.commit()

        u = await get_user(db, row["id"])
        balance = await get_balance(db, row["id"])
        return {"token": token, "user": user_payload(u, balance)}
    finally:
        await db.close()


@app.post("/api/login")
async def api_login(req: LoginRequest):
    email = req.email.strip().lower()
    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=400, detail="Некорректный email")
    db = await get_db()
    try:
        cursor = await db.execute("SELECT * FROM users WHERE email = ?", (email,))
        row = await cursor.fetchone()
        if not row or not row["password_hash"] or not verify_password(req.password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Неверный email или пароль")
        if not row["email_verified"]:
            raise HTTPException(status_code=403, detail="Email не подтверждён. Введите код из письма.")

        token = new_session_token()
        await db.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+30 days'))",
            (token, row["id"]),
        )
        await db.commit()

        balance = await get_balance(db, row["id"])
        return {"token": token, "user": user_payload(row, balance)}
    finally:
        await db.close()


@app.get("/api/me")
async def api_me(authorization: str | None = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется вход")
    db = await get_db()
    try:
        user_id = await get_user_id_from_token(db, authorization[7:].strip())
        if not user_id:
            raise HTTPException(status_code=401, detail="Сессия недействительна")
        row = await get_user(db, user_id)
        balance = await get_balance(db, user_id)
        return user_payload(row, balance)
    finally:
        await db.close()


@app.post("/api/avatar")
async def api_upload_avatar(file: UploadFile = File(...), authorization: str | None = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется вход")

    filename = file.filename or ""
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in AVATAR_ALLOWED_EXTS:
        raise HTTPException(status_code=400, detail="Допустимы JPG, PNG, WebP")

    data = await file.read()
    if len(data) > AVATAR_MAX_SIZE:
        raise HTTPException(status_code=400, detail="Файл больше 2 МБ")

    db = await get_db()
    try:
        user_id = await get_user_id_from_token(db, authorization[7:].strip())
        if not user_id:
            raise HTTPException(status_code=401, detail="Сессия недействительна")
    finally:
        await db.close()

    os.makedirs(AVATAR_DIR, exist_ok=True)
    for old in glob.glob(os.path.join(AVATAR_DIR, f"{user_id}.*")):
        os.remove(old)
    new_name = f"{user_id}-{int(time.time())}.{ext}"
    with open(os.path.join(AVATAR_DIR, new_name), "wb") as f:
        f.write(data)

    avatar_url = f"/uploads/avatars/{new_name}"
    db = await get_db()
    try:
        await db.execute("UPDATE users SET avatar_url = ? WHERE id = ?", (avatar_url, user_id))
        await db.commit()
    finally:
        await db.close()

    return {"avatar_url": avatar_url}


@app.post("/api/logout")
async def api_logout(authorization: str | None = Header(default=None)):
    if authorization and authorization.startswith("Bearer "):
        db = await get_db()
        try:
            await db.execute("DELETE FROM sessions WHERE token = ?", (authorization[7:].strip(),))
            await db.commit()
        finally:
            await db.close()
    return {"ok": True}


@app.post("/api/link-telegram")
async def api_link_telegram(req: LinkTelegramRequest, authorization: str | None = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется вход")

    telegram_id = str(req.auth_data.get("id", "")).strip()
    if not telegram_id:
        raise HTTPException(status_code=400, detail="Нет telegram id в данных авторизации")

    if not verify_telegram_auth(req.auth_data, BOT_TOKEN):
        raise HTTPException(status_code=400, detail="Подпись Telegram не прошла проверку")

    db = await get_db()
    try:
        user_id = await get_user_id_from_token(db, authorization[7:].strip())
        if not user_id:
            raise HTTPException(status_code=401, detail="Сессия недействительна")

        # если telegram уже привязан к другому аккаунту — сливаем его в текущий
        cursor = await db.execute("SELECT id FROM users WHERE telegram_id = ?", (telegram_id,))
        row = await cursor.fetchone()
        if row and row["id"] != user_id:
            await merge_users(db, user_id, row["id"])

        first_name = req.auth_data.get("first_name", "") or ""
        username = req.auth_data.get("username", "") or ""
        await db.execute(
            "UPDATE users SET telegram_id = ?, first_name = ?, username = ? WHERE id = ?",
            (telegram_id, first_name, username, user_id),
        )
        await db.commit()

        user = await get_user(db, user_id)
        balance = await get_balance(db, user_id)
        return user_payload(user, balance)
    finally:
        await db.close()


@app.post("/api/link-yandex")
async def api_link_yandex(req: LinkYandexRequest, authorization: str | None = Header(default=None)):
    """Привязать Яндекс к текущему аккаунту. Новый токен не выдаётся."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется вход")
    if not yandex_configured():
        raise HTTPException(status_code=503, detail="Вход через Яндекс не настроен")

    yandex_id, _email, first_name = await _yandex_profile(req.code)

    db = await get_db()
    try:
        user_id = await get_user_id_from_token(db, authorization[7:].strip())
        if not user_id:
            raise HTTPException(status_code=401, detail="Сессия недействительна")

        # если yandex уже привязан к другому аккаунту — сливаем его в текущий
        cursor = await db.execute("SELECT id FROM users WHERE yandex_id = ?", (yandex_id,))
        row = await cursor.fetchone()
        if row and row["id"] != user_id:
            await merge_users(db, user_id, row["id"])

        await attach_yandex(db, user_id, yandex_id, first_name=first_name, overwrite=True)
        await db.commit()

        user = await get_user(db, user_id)
        balance = await get_balance(db, user_id)
        return user_payload(user, balance)
    finally:
        await db.close()


@app.get("/api/google-auth/start")
def api_google_auth_start(state: str = ""):
    """Редирект на страницу согласия Google (используется попапом входа)."""
    if not google_configured():
        raise HTTPException(status_code=503, detail="Вход через Google не настроен")
    return RedirectResponse(build_google_authorize_url(state))


async def _google_profile(code: str) -> tuple[str, str, str]:
    """Обменять код на профиль. Возвращает (google_id, email, first_name)."""
    try:
        profile = await fetch_google_profile(code.strip())
    except Exception:
        raise HTTPException(status_code=400, detail="Google не подтвердил вход")

    google_id = str(profile.get("sub", "")).strip()
    if not google_id:
        raise HTTPException(status_code=400, detail="В профиле Google нет id")

    email = (profile.get("email") or "").strip()
    first_name = (profile.get("given_name") or profile.get("name") or "").strip()
    return google_id, email, first_name


@app.post("/api/google-auth")
async def api_google_auth(req: GoogleAuthRequest):
    """Вход (mode=login) или регистрация (mode=register) через Google.

    login никогда не создаёт аккаунт: нет совпадения по google_id или email → 404.
    register при совпадении email привязывает Google к существующему аккаунту.
    """
    if not google_configured():
        raise HTTPException(status_code=503, detail="Вход через Google не настроен")

    google_id, email, first_name = await _google_profile(req.code)

    db = await get_db()
    try:
        user_id = await login_by_google(db, google_id, email, first_name)

        if user_id is None:
            if req.mode == "login":
                raise HTTPException(
                    status_code=404, detail="Аккаунт не найден — зарегистрируйтесь"
                )
            user_id = await register_by_google(db, google_id, email, first_name, req.ref)

        token = new_session_token()
        await db.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+30 days'))",
            (token, user_id),
        )
        await db.commit()

        user = await get_user(db, user_id)
        balance = await get_balance(db, user_id)
        return {"token": token, "user": user_payload(user, balance)}
    except sqlite3.IntegrityError:
        await db.rollback()
        if req.mode == "register":
            user_id = await login_by_google(db, google_id, email, first_name)
            if user_id:
                token = new_session_token()
                await db.execute(
                    "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+30 days'))",
                    (token, user_id),
                )
                await db.commit()
                user = await get_user(db, user_id)
                balance = await get_balance(db, user_id)
                return {"token": token, "user": user_payload(user, balance)}
        raise HTTPException(
            status_code=409, detail="Этот Google уже привязан к другому аккаунту"
        )
    finally:
        await db.close()


@app.post("/api/link-google")
async def api_link_google(req: LinkGoogleRequest, authorization: str | None = Header(default=None)):
    """Привязать Google к текущему аккаунту. Новый токен не выдаётся."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется вход")
    if not google_configured():
        raise HTTPException(status_code=503, detail="Вход через Google не настроен")

    google_id, _email, first_name = await _google_profile(req.code)

    db = await get_db()
    try:
        user_id = await get_user_id_from_token(db, authorization[7:].strip())
        if not user_id:
            raise HTTPException(status_code=401, detail="Сессия недействительна")

        cursor = await db.execute("SELECT id FROM users WHERE google_id = ?", (google_id,))
        row = await cursor.fetchone()
        if row and row["id"] != user_id:
            await merge_users(db, user_id, row["id"])

        await attach_google(db, user_id, google_id, first_name=first_name, overwrite=True)
        await db.commit()

        user = await get_user(db, user_id)
        balance = await get_balance(db, user_id)
        return user_payload(user, balance)
    finally:
        await db.close()


@app.post("/api/humanize", response_model=HumanizeResponse)
async def api_humanize(req: HumanizeRequest, request: Request):
    if req.tool not in TOOLS:
        raise HTTPException(status_code=400, detail="Неизвестный инструмент")
    if req.tool == "humanize" and req.style not in STYLES:
        raise HTTPException(status_code=400, detail="Неизвестный стиль")
    if req.discipline is not None and req.discipline.strip().lstrip("#").lower() not in humantext_rules.DISCIPLINES:
        raise HTTPException(status_code=400, detail="Неизвестная дисциплина")

    db = await get_db()
    try:
        user_id = await require_user_id(request, db)

        try:
            result = await run_tool_for_user(
                db, user_id, req.tool, req.text, req.style, req.extra_instruction,
                req.topic, discipline=req.discipline,
            )
        except LimitExceeded:
            raise HTTPException(
                status_code=402,
                detail="Лимит исчерпан. Оформите доступ Pro на 30 дней — в него входит 100 000 токенов; "
                "при активном доступе можно докупать пакеты.",
            )
        except SubscriptionRequired:
            raise HTTPException(
                status_code=402,
                detail="Токены и платные инструменты доступны только при активном доступе Pro. "
                "Продлите доступ — остаток токенов сохранится.",
            )
        except FreeTierPaused:
            raise HTTPException(
                status_code=503,
                detail="Бесплатные попытки временно приостановлены — дневной лимит сервиса. "
                "Тариф работает: купите пакет токенов.",
            )
        except SocialLoginRequired:
            raise HTTPException(
                status_code=403,
                detail="Бесплатные попытки — после привязки Telegram или Яндекса. "
                "Привяжите в аккаунте (или купите пакет токенов).",
            )
        except TextTooLong as e:
            if e.free:
                detail = (
                    f"Бесплатная попытка — до {e.limit} знаков, в тексте {e.length}. "
                    f"На тарифе можно обрабатывать до {PAID_TEXT_LIMIT} знаков за раз."
                )
            else:
                detail = (
                    f"За одну обработку — не больше {e.limit} знаков, в тексте {e.length}."
                )
            raise HTTPException(status_code=400, detail=detail)

        await db.commit()

        changes_made = result.get("changes_made")
        if changes_made is None:
            changes_made = len(result.get("changes") or result.get("issues") or [])

        return HumanizeResponse(
            humanized=result["humanized"],
            changes_made=changes_made,
            tokens_used=result["tokens_used"],
            free_remaining=result.get("free_remaining"),
            tokens_balance=result.get("tokens_balance"),
            tool=result.get("tool", "humanize"),
            changes=result.get("changes"),
            score=result.get("score"),
            reasons=result.get("reasons"),
            issues=result.get("issues"),
        )
    finally:
        await db.close()


def _preview_snippet(text: str, limit: int = 220) -> str:
    """Первые 1–2 предложения результата для teaser-превью; полный текст — после входа."""
    text = (text or "").strip()
    if len(text) <= limit:
        return text
    cut = text[:limit]
    idx = max(cut.rfind(". "), cut.rfind("! "), cut.rfind("? "), cut.rfind("…"))
    if idx >= 60:
        return cut[: idx + 1].strip()
    sp = cut.rfind(" ")
    return (cut[:sp] if sp >= 60 else cut).strip() + "…"


@app.post("/api/humanize-preview")
async def api_humanize_preview(req: PreviewRequest, request: Request):
    """Анонимная обработка для teaser/gate. Полный текст НЕ отдаётся — только
    preview_id + короткий snippet для превью; целиком текст отдаёт
    /api/reveal-preview уже авторизованному."""
    if req.style not in STYLES:
        raise HTTPException(status_code=400, detail="Неизвестный стиль")

    client_ip = request.headers.get("X-Real-IP") or (
        request.client.host if request.client else ""
    )

    db = await get_db()
    try:
        cursor = await db.execute(
            "SELECT COUNT(*) FROM previews WHERE ip = ? AND created_at > datetime('now', '-1 hour')",
            (client_ip,),
        )
        if (await cursor.fetchone())[0] >= PREVIEW_RATE_LIMIT:
            raise HTTPException(
                status_code=429, detail="Слишком много попыток. Попробуйте позже."
            )

        result = await humanize(req.text, style=req.style, extra=req.extra_instruction)
        preview_id = str(uuid.uuid4())
        await db.execute(
            "INSERT INTO previews (id, ip, humanized, tokens_used, input_length) VALUES (?, ?, ?, ?, ?)",
            (
                preview_id,
                client_ip,
                result["humanized"],
                result["tokens_used"],
                len(req.text),
            ),
        )
        # Не копим чужой текст дольше, чем нужно.
        await db.execute(
            "DELETE FROM previews WHERE created_at < datetime('now', '-30 minutes')"
        )
        await db.commit()
        return {
            "preview_id": preview_id,
            "snippet": _preview_snippet(result["humanized"]),
        }
    finally:
        await db.close()


@app.post("/api/reveal-preview", response_model=HumanizeResponse)
async def api_reveal_preview(
    req: RevealPreviewRequest, authorization: str | None = Header(default=None)
):
    """Отдать результат анонимной обработки после входа, списав 1 попытку.

    Списание идемпотентно: повторный запрос по тому же preview_id отдаёт текст
    без повторного списания. Тот же учёт, что в humanize_for_user, но без
    повторного вызова модели.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Войдите, чтобы увидеть результат")

    db = await get_db()
    try:
        user_id = await get_user_id_from_token(db, authorization[7:].strip())
        if not user_id:
            raise HTTPException(status_code=401, detail="Сессия недействительна")

        cursor = await db.execute(
            "SELECT humanized, tokens_used, input_length, revealed_by FROM previews WHERE id = ?",
            (req.preview_id,),
        )
        preview = await cursor.fetchone()
        if not preview:
            raise HTTPException(
                status_code=404,
                detail="Результат не найден или устарел. Попробуйте ещё раз.",
            )

        used = await get_usage(db, user_id)
        balance = await get_balance(db, user_id)

        # Уже раскрывали — отдаём без повторного списания.
        if preview["revealed_by"]:
            if preview["revealed_by"] != user_id:
                raise HTTPException(status_code=403, detail="Этот результат привязан к другому аккаунту")
            return HumanizeResponse(
                humanized=preview["humanized"],
                changes_made=0,
                tokens_used=preview["tokens_used"],
                free_remaining=max(0, FREE_LIMIT - used),
            )

        try:
            kind, used, balance = await attempt_kind(db, user_id)
        except SocialLoginRequired:
            raise HTTPException(
                status_code=403,
                detail="Бесплатные попытки — после привязки Telegram или Яндекса. "
                "Привяжите в аккаунте — результат сразу откроется.",
            )
        except SubscriptionRequired:
            raise HTTPException(
                status_code=402,
                detail="Токены доступны только при активном доступе Pro. "
                "Продлите доступ — остаток токенов сохранится.",
            )
        except LimitExceeded:
            raise HTTPException(
                status_code=402,
                detail="Лимит исчерпан. Оформите доступ Pro на 30 дней — в него входит 100 000 токенов.",
            )

        if kind == "free":
            try:
                await ensure_free_budget(db)
            except FreeTierPaused:
                raise HTTPException(
                    status_code=503,
                    detail="Бесплатные попытки временно приостановлены — дневной лимит сервиса.",
                )

        await db.execute(
            "INSERT INTO usage (user_id, input_length, tokens_used, kind) VALUES (?, ?, ?, ?)",
            (user_id, preview["input_length"], preview["tokens_used"], kind),
        )

        free_remaining = None
        new_balance = None
        if kind == "paid":
            new_balance = max(0, balance - preview["tokens_used"])
            await db.execute(
                "UPDATE subscriptions SET tokens_balance = ? WHERE user_id = ?",
                (new_balance, user_id),
            )
        else:
            free_remaining = FREE_LIMIT - used - 1

        await db.execute(
            "UPDATE previews SET revealed_by = ? WHERE id = ?", (user_id, req.preview_id)
        )
        await db.commit()

        return HumanizeResponse(
            humanized=preview["humanized"],
            changes_made=0,
            tokens_used=preview["tokens_used"],
            free_remaining=free_remaining,
            tokens_balance=new_balance,
        )
    finally:
        await db.close()


@app.get("/api/usage/{user_id}")
async def api_usage(user_id: str):
    db = await get_db()
    try:
        used = await get_usage(db, user_id)
        balance = await get_balance(db, user_id)
        return {
            "user_id": user_id,
            "used": used,
            "free_limit": FREE_LIMIT,
            "free_remaining": max(0, FREE_LIMIT - used),
            "tokens_balance": balance,
        }
    finally:
        await db.close()


@app.post("/api/create-payment", response_model=CreatePaymentResponse)
async def api_create_payment(
    req: CreatePaymentRequest,
    request: Request,
    authorization: str | None = Header(default=None),
):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Войдите, чтобы оплатить")

    international = req.currency.upper() == "USD"
    if req.pack not in (INTERNATIONAL_PACKS if international else ALL_PACKS):
        raise HTTPException(status_code=400, detail="Неизвестный пакет")
    if international and not robokassa_configured():
        raise HTTPException(status_code=503, detail="Международная оплата пока не настроена")

    db = await get_db()
    try:
        user_id = await get_user_id_from_token(db, authorization[7:].strip())
        if not user_id:
            raise HTTPException(status_code=401, detail="Сессия недействительна")
        # Доппакеты токенов — только при активном доступе Pro. Иначе человек
        # покупает токены, которыми не может пользоваться (тратить их можно
        # только при активном доступе Pro).
        if req.pack in TOKEN_PACKS and not await has_active_subscription(db, user_id):
            raise HTTPException(
                status_code=402,
                detail=(
                    "Доппакеты токенов доступны только при активном доступе Pro. "
                    "Сначала оформите доступ на 30 дней — затем сможете докупить токены."
                ),
            )
        referred_by = await get_referred_by(db, user_id)
        discounted = bool(referred_by) and req.pack != "pro"

        if international:
            # Robokassa списывает в рублях — считаем от USD-цены по курсу.
            price = pack_price_rub(req.pack, discounted)
        else:
            price = ALL_PACKS[req.pack]["price"]
            if discounted:
                price = round(price * (1 - AFFILIATE_BUYER_DISCOUNT))

        order_id, state, _, existing_url = await reserve_order(
            db, user_id, req.pack, price, discounted, req.return_url
        )
        user = await get_user(db, user_id)
    finally:
        await db.close()

    # Платёж уже создан (двойной клик, второй таб, ретрай) — отдаём ту же
    # ссылку и не создаём второе списание.
    if state == "reuse" and existing_url:
        return CreatePaymentResponse(payment_url=existing_url)

    try:
        if international:
            url = robokassa_client.create_payment(
                pack_id=req.pack,
                amount_rub=price,
                order_id=order_id,
                email=(user["email"] or "") if user else "",
                culture=req.culture,
            )
            db = await get_db()
            try:
                # payment_id у Robokassa появляется только в уведомлении, поэтому
                # placeholder — id заказа; корреляция идёт через Shp_order_id.
                await mark_order_created(db, order_id, order_id, url)
            finally:
                await db.close()
            return CreatePaymentResponse(payment_url=url)

        result = await asyncio.to_thread(
            create_payment,
            user_id,
            req.return_url,
            req.pack,
            discounted,
            None,
            order_id,
            (user["email"] if user else None),
        )
        if not result.get("payment_url"):
            request.state.alerted = True
            await alert_error(
                "payment", f"ЮKassa создала платёж без ссылки на оплату (pack={req.pack})"
            )
            raise HTTPException(status_code=502, detail="ЮKassa не вернула ссылку на оплату")

        db = await get_db()
        try:
            await mark_order_created(
                db, order_id, result["payment_id"], result["payment_url"]
            )
        finally:
            await db.close()

        return CreatePaymentResponse(payment_url=result["payment_url"])
    except HTTPException:
        raise
    except Exception as exc:
        # Провайдер отказал (например, магазин в ЮKassa отключён: 403 forbidden).
        # Наружу — понятный текст, детали — в journal и алертом владельцу.
        print(
            f"[payment] провайдер отказал pack={req.pack} currency={req.currency}: "
            f"{type(exc).__name__}: {exc}",
            flush=True,
        )
        await alert_error(
            "payment",
            "Платёжный провайдер отказал при создании платежа.\n"
            f"пакет: {req.pack}, валюта: {req.currency}\n"
            f"{type(exc).__name__}: {str(exc)[:300]}",
        )
        request.state.alerted = True
        raise HTTPException(
            status_code=502,
            detail=(
                "Платёжный сервис отклонил операцию, деньги не списаны. "
                "Попробуйте позже или напишите в поддержку."
            ),
        ) from exc


# Официальные IP ЮKassa для HTTP-уведомлений
# (https://yookassa.ru/developers/using-api/webhooks — «IP-адреса серверов ЮKassa»)
YOOKASSA_WEBHOOK_NETWORKS = [
    ipaddress.ip_network(n)
    for n in (
        "185.71.76.0/27",
        "185.71.77.0/27",
        "77.75.153.0/25",
        "77.75.156.11/32",
        "77.75.156.35/32",
        "77.75.154.128/25",
        "2a02:5180::/32",
    )
]


def _is_yookassa_ip(ip: str) -> bool:
    try:
        addr = ipaddress.ip_address(ip)
    except ValueError:
        return False
    return any(addr in net for net in YOOKASSA_WEBHOOK_NETWORKS)


@app.post("/api/yookassa-webhook")
async def api_yookassa_webhook(request: Request):
    # nginx проксирует реальный IP в X-Real-IP (перезаписывает клиентское значение),
    # поэтому подделать заголовок извне нельзя.
    client_ip = request.headers.get("X-Real-IP") or (request.client.host if request.client else "")
    if not _is_yookassa_ip(client_ip):
        raise HTTPException(status_code=403, detail="Forbidden")
    body = await request.json()
    try:
        success = await handle_webhook(body)
    except Exception as exc:
        print(f"[webhook] ЮKassa: {type(exc).__name__}: {exc}", flush=True)
        await alert_error(
            "webhook",
            f"Сбой обработки уведомления ЮKassa: {type(exc).__name__}: {str(exc)[:300]}",
        )
        raise HTTPException(status_code=500, detail="Webhook processing failed")
    return {"ok": success}


def _is_robokassa_ip(ip: str) -> bool:
    try:
        addr = ipaddress.ip_address(ip)
    except ValueError:
        return False
    return any(addr == ipaddress.ip_address(n) for n in ROBOKASSA_IP_NETWORKS)


@app.api_route("/api/robokassa-result", methods=["GET", "POST"])
async def api_robokassa_result(request: Request):
    """Серверное уведомление Robokassa об оплате (ResultURL).

    Robokassa ждёт ответ строго `OK{InvId}` — иначе считает уведомление
    недоставленным и повторяет запрос.
    """
    client_ip = request.headers.get("X-Real-IP") or (request.client.host if request.client else "")
    if not _is_robokassa_ip(client_ip):
        raise HTTPException(status_code=403, detail="Forbidden")

    if request.method == "POST":
        form = await request.form()
        params = {k: str(v) for k, v in form.items()}
    else:
        params = dict(request.query_params)

    inv_id = str(params.get("InvId", ""))
    if not robokassa_client.verify_result(params):
        raise HTTPException(status_code=400, detail="Bad signature")

    order_id = str(params.get("Shp_order_id", ""))
    if not order_id:
        raise HTTPException(status_code=400, detail="Нет Shp_order_id")

    db = await get_db()
    try:
        cursor = await db.execute(
            "SELECT user_id, pack_id, status FROM orders WHERE id = ?", (order_id,)
        )
        order = await cursor.fetchone()
        if not order:
            raise HTTPException(status_code=404, detail="Заказ не найден")

        # Идемпотентность: Robokassa повторяет уведомление, а начислять дважды нельзя.
        if order["status"] != "paid":
            tokens = INTERNATIONAL_PACKS[order["pack_id"]]["tokens"]
            # Для доступа на месяц выставляем expires_at=+30 дней; карта не
            # сохраняется, автопродления нет.
            try:
                await credit_tokens(
                    db,
                    order["user_id"],
                    tokens,
                    is_subscription=(order["pack_id"] == "pro"),
                )
                await mark_order_paid(db, order_id, f"robokassa:{inv_id}")
                await db.commit()
            except Exception as exc:
                await db.rollback()
                print(f"[webhook] Robokassa: {type(exc).__name__}: {exc}", flush=True)
                await alert_error(
                    "webhook",
                    "Сбой начисления по уведомлению Robokassa "
                    f"(заказ {order_id}, оплачен, токены НЕ начислены): "
                    f"{type(exc).__name__}: {str(exc)[:300]}",
                )
                raise HTTPException(status_code=500, detail="Credit failed")
    finally:
        await db.close()

    return PlainTextResponse(f"OK{inv_id}")


@app.get("/api/key")
async def api_get_key(authorization: str | None = Header(default=None)):
    """Текущий API-ключ (маска) для MCP/внешних клиентов. Полный ключ — только при создании."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется вход")
    db = await get_db()
    try:
        user_id = await get_user_id_from_token(db, authorization[7:].strip())
        if not user_id:
            raise HTTPException(status_code=401, detail="Сессия недействительна")
        cursor = await db.execute("SELECT api_key_prefix FROM users WHERE id = ?", (user_id,))
        row = await cursor.fetchone()
        return {"prefix": (row["api_key_prefix"] if row else None)}
    finally:
        await db.close()


@app.post("/api/key")
async def api_create_key(authorization: str | None = Header(default=None)):
    """Создать/пересоздать API-ключ. Полный ключ возвращается один раз."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется вход")
    db = await get_db()
    try:
        user_id = await get_user_id_from_token(db, authorization[7:].strip())
        if not user_id:
            raise HTTPException(status_code=401, detail="Сессия недействительна")
        key = new_api_key()
        await db.execute(
            "UPDATE users SET api_key_hash = ?, api_key_prefix = ? WHERE id = ?",
            (hash_api_key(key), key[:8], user_id),
        )
        await db.commit()
        return {"key": key, "prefix": key[:8]}
    finally:
        await db.close()


@app.delete("/api/key")
async def api_delete_key(authorization: str | None = Header(default=None)):
    """Отозвать API-ключ."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется вход")
    db = await get_db()
    try:
        user_id = await get_user_id_from_token(db, authorization[7:].strip())
        if not user_id:
            raise HTTPException(status_code=401, detail="Сессия недействительна")
        await db.execute(
            "UPDATE users SET api_key_hash = NULL, api_key_prefix = NULL WHERE id = ?",
            (user_id,),
        )
        await db.commit()
        return {"ok": True}
    finally:
        await db.close()


@app.get("/api/subscription-status")
async def api_subscription_status(authorization: str | None = Header(default=None)):
    """Статус подписки, норма токенов и расход по текущему пользователю."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется вход")

    db = await get_db()
    try:
        user_id = await get_user_id_from_token(db, authorization[7:].strip())
        if not user_id:
            user_id = await get_user_id_from_api_key(db, authorization[7:].strip())
        if not user_id:
            raise HTTPException(status_code=401, detail="Сессия недействительна")

        await touch_last_seen(db, user_id)

        cursor = await db.execute(
            """SELECT status, tokens_balance, expires_at, payment_method_id,
                      (expires_at IS NOT NULL AND expires_at > datetime('now')) AS in_period
                 FROM subscriptions WHERE user_id = ?""",
            (user_id,),
        )
        sub = await cursor.fetchone()

        cursor = await db.execute(
            "SELECT COALESCE(SUM(tokens_used), 0) FROM usage WHERE user_id = ?",
            (user_id,),
        )
        spent = (await cursor.fetchone())[0]

        used = await get_usage(db, user_id)
        # Бесплатные попытки — только с привязкой Telegram/Яндекс (lib/core.py:
        # attempt_kind). Иначе клиент обещал бы то, чего сервер не даст.
        social_ok = (not FREE_TIER_REQUIRES_SOCIAL) or await has_social_login(db, user_id)
        free_available = used < FREE_LIMIT and social_ok
        free_remaining = max(0, FREE_LIMIT - used) if social_ok else 0
        # Каким лимитом длины ограничена следующая обработка: бесплатная
        # попытка короче платной (см. lib/core.py).
        text_limit = FREE_TEXT_LIMIT if free_available else PAID_TEXT_LIMIT
        free_requires_login = FREE_TIER_REQUIRES_SOCIAL and not social_ok

        if not sub:
            return {
                "status": "free",
                "tokens_balance": 0,
                "expires_at": None,
                "has_card": False,
                "active": False,
                "pro_access": False,
                "auto_renew": False,
                "limit": PRO_TOKENS,
                "spent": spent,
                "free_remaining": free_remaining,
                "text_limit": text_limit,
                "free_requires_login": free_requires_login,
            }

        # Подписка активна, пока идёт оплаченный период. После отмены доступ
        # сохраняется до даты — меняется только автосписание.
        # Автопродление реально работает только если магазину разрешён рекуррент.
        auto_renew = sub["payment_method_id"] is not None and RECURRING_ENABLED
        # Платные инструменты и трата токенов — по активной Pro или по наследию
        # (покупатели токен-пакетов со status='pro' без срока).
        pro_access = await has_pro_access(db, user_id)
        active = sub["status"] == "pro" and bool(sub["in_period"])

        return {
            "status": sub["status"],
            "tokens_balance": sub["tokens_balance"],
            "expires_at": sub["expires_at"],
            "has_card": auto_renew,
            "active": active,
            "pro_access": pro_access,
            "auto_renew": auto_renew,
            "limit": PRO_TOKENS,
            "spent": spent,
            "free_remaining": free_remaining,
            "text_limit": text_limit,
            "free_requires_login": free_requires_login,
        }
    finally:
        await db.close()


@app.get("/api/affiliate")
async def api_affiliate(authorization: str | None = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Требуется вход")
    db = await get_db()
    try:
        user_id = await get_user_id_from_token(db, authorization[7:].strip())
        if not user_id:
            raise HTTPException(status_code=401, detail="Сессия недействительна")
        user = await get_user(db, user_id)

        l1 = await db.execute("SELECT COUNT(*) FROM users WHERE referred_by = ?", (user_id,))
        referrals_l1 = (await l1.fetchone())[0]

        l2 = await db.execute(
            "SELECT COUNT(*) FROM users WHERE referred_by IN (SELECT id FROM users WHERE referred_by = ?)",
            (user_id,),
        )
        referrals_l2 = (await l2.fetchone())[0]

        earned = await db.execute(
            "SELECT COALESCE(SUM(amount_rub), 0) FROM affiliate_commissions WHERE parent_user_id = ?",
            (user_id,),
        )
        earned_total = (await earned.fetchone())[0]

        unpaid = await db.execute(
            "SELECT COALESCE(SUM(amount_rub), 0) FROM affiliate_commissions WHERE parent_user_id = ? AND paid = 0",
            (user_id,),
        )
        balance_unpaid = (await unpaid.fetchone())[0]

        hist = await db.execute(
            """SELECT level, pack_id, amount_rub, paid, created_at
               FROM affiliate_commissions
               WHERE parent_user_id = ?
               ORDER BY created_at DESC, id DESC
               LIMIT 50""",
            (user_id,),
        )
        history = [
            {
                "level": r["level"],
                "pack_name": ALL_PACKS.get(r["pack_id"], {}).get("name", r["pack_id"]),
                "amount_rub": r["amount_rub"],
                "paid": bool(r["paid"]),
                "created_at": r["created_at"],
            }
            for r in await hist.fetchall()
        ]

        code = user["referral_code"] or ""
        if not code:
            code = generate_referral_code()
            await db.execute("UPDATE users SET referral_code = ? WHERE id = ?", (code, user_id))
            await db.commit()
        return {
            "referral_code": code,
            "referral_link": f"https://homotext.ru/?ref={code}",
            "referrals_l1": referrals_l1,
            "referrals_l2": referrals_l2,
            "earned_total": earned_total,
            "balance_unpaid": balance_unpaid,
            "history": history,
        }
    finally:
        await db.close()


@app.get("/api/admin/affiliate")
async def api_admin_affiliate(authorization: str | None = Header(default=None)):
    db = await get_db()
    try:
        await require_admin_session(db, authorization)
        rows = await db.execute("""
            SELECT u.id, u.email, u.username, u.first_name, u.referral_code,
                   (SELECT COUNT(*) FROM users r1 WHERE r1.referred_by = u.id) AS l1,
                   (SELECT COUNT(*) FROM users r2 WHERE r2.referred_by IN
                       (SELECT id FROM users WHERE referred_by = u.id)) AS l2,
                   COALESCE((SELECT SUM(amount_rub) FROM affiliate_commissions c
                       WHERE c.parent_user_id = u.id), 0) AS earned,
                   COALESCE((SELECT SUM(amount_rub) FROM affiliate_commissions c
                       WHERE c.parent_user_id = u.id AND c.paid = 0), 0) AS unpaid
            FROM users u
            WHERE u.referral_code IS NOT NULL
            ORDER BY unpaid DESC
        """)
        return [dict(r) for r in await rows.fetchall()]
    finally:
        await db.close()


@app.post("/api/admin/affiliate/payout")
async def api_admin_payout(req: PayoutRequest, authorization: str | None = Header(default=None)):
    db = await get_db()
    try:
        await require_admin_session(db, authorization)
        await db.execute(
            "UPDATE affiliate_commissions SET paid = 1 WHERE parent_user_id = ? AND paid = 0",
            (req.user_id,),
        )
        await db.commit()
        return {"ok": True}
    finally:
        await db.close()


@app.get("/api/admin/users")
async def api_admin_users(authorization: str | None = Header(default=None)):
    db = await get_db()
    try:
        await require_admin_session(db, authorization)
        rows = await db.execute("""
            SELECT u.id, u.email, u.username, u.first_name, u.telegram_id,
                   u.is_admin, u.referred_by, u.referral_code, u.created_at,
                   u.bot_status, u.last_seen, u.last_bot_seen,
                   u.ref_source,
                   (SELECT COUNT(*) FROM users r WHERE r.referred_by = u.id) AS referrals_l1,
                   (SELECT COUNT(*) FROM users r2 WHERE r2.referred_by IN
                       (SELECT id FROM users WHERE referred_by = u.id)) AS referrals_l2,
                   COALESCE((SELECT tokens_balance FROM subscriptions s WHERE s.user_id = u.id), 0) AS tokens_balance,
                   COALESCE((SELECT status FROM subscriptions s WHERE s.user_id = u.id), 'free') AS sub_status,
                   (SELECT expires_at FROM subscriptions s WHERE s.user_id = u.id) AS sub_expires_at,
                   COALESCE(agg.uses_count, 0) AS uses_count,
                   COALESCE(agg.tokens_spent, 0) AS tokens_spent
            FROM users u
            LEFT JOIN (
                SELECT user_id, COUNT(*) AS uses_count, SUM(tokens_used) AS tokens_spent
                FROM usage GROUP BY user_id
            ) agg ON agg.user_id = u.id
            ORDER BY u.created_at DESC
        """)
        result = []
        for r in await rows.fetchall():
            d = dict(r)
            d["is_admin"] = bool(d["is_admin"])
            d["referred_by_email"] = None
            if d["referred_by"]:
                ref = await get_user(db, d["referred_by"])
                if ref:
                    d["referred_by_email"] = (
                        ref["email"] or ref["username"] or ref["first_name"] or ref["telegram_id"]
                    )
            result.append(d)
        return result
    finally:
        await db.close()


@app.get("/api/admin/users/{user_id}/referrals")
async def api_admin_user_referrals(user_id: str, authorization: str | None = Header(default=None)):
    db = await get_db()
    try:
        await require_admin_session(db, authorization)
        rows = await db.execute("""
            SELECT id, email, username, first_name, telegram_id, created_at,
                   COALESCE((SELECT tokens_balance FROM subscriptions s WHERE s.user_id = users.id), 0) AS tokens_balance
            FROM users
            WHERE referred_by = ?
            ORDER BY created_at DESC
        """, (user_id,))
        return [dict(r) for r in await rows.fetchall()]
    finally:
        await db.close()


@app.post("/api/admin/grant-pro")
async def api_admin_grant_pro(
    req: GrantProRequest, authorization: str | None = Header(default=None)
):
    """Выдать Pro без оплаты на `days` дней (админская ручная выдача).

    Токены начисляются пропорционально сроку (30 дней = PRO_TOKENS). Если
    подписка ещё активна — срок продлевается от текущей даты окончания.
    """
    db = await get_db()
    try:
        await require_admin_session(db, authorization)
        cursor = await db.execute("SELECT id FROM users WHERE id = ?", (req.user_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Пользователь не найден")

        tokens = PRO_TOKENS * req.days // 30
        shift = f"+{req.days} days"
        await db.execute(
            """INSERT INTO subscriptions (user_id, status, tokens_balance, subscribed_at, expires_at)
               VALUES (?, 'pro', ?, datetime('now'), datetime('now', ?))
               ON CONFLICT(user_id) DO UPDATE SET
                 status = 'pro',
                 tokens_balance = tokens_balance + ?,
                 subscribed_at = datetime('now'),
                 expires_at = datetime(
                   CASE
                     WHEN subscriptions.expires_at IS NOT NULL
                      AND subscriptions.expires_at > datetime('now')
                     THEN subscriptions.expires_at
                     ELSE datetime('now')
                   END, ?)""",
            (req.user_id, tokens, shift, tokens, shift),
        )
        await db.commit()

        cursor = await db.execute(
            "SELECT status, tokens_balance, expires_at FROM subscriptions WHERE user_id = ?",
            (req.user_id,),
        )
        row = await cursor.fetchone()
        return {
            "ok": True,
            "sub_status": row["status"],
            "sub_expires_at": row["expires_at"],
            "tokens_balance": row["tokens_balance"],
        }
    finally:
        await db.close()


async def _pro_plus_access(db, user_id: str) -> bool:
    """PRO+ на этапе 1 доступен только админу или вручную выданному уровню."""
    row = await get_user(db, user_id)
    if row and row["is_admin"]:
        return True
    q = await quota.get_quota(db, user_id)
    return bool(q and q["tier"] in ("pro_plus", "elite"))


@app.post("/api/pro-plus/humanize")
async def api_pro_plus_humanize(req: ProPlusHumanizeRequest, request: Request):
    """Глубокое очеловечивание длинного текста (тариф PRO+)."""
    db = await get_db()
    task_id = uuid.uuid4().hex
    try:
        user_id = await require_user_id(request, db)
        if not await _pro_plus_access(db, user_id):
            raise HTTPException(status_code=403, detail="Тариф PRO+ недоступен")

        billable = await quota.reserve(db, user_id, task_id, req.text)

        try:
            result = await pro_plus.ProPlusPipeline().process(req.text)
        except Exception as exc:
            await quota.release(db, task_id, f"{type(exc).__name__}: {str(exc)[:300]}")
            raise HTTPException(status_code=502, detail="Обработка PRO+ не удалась")

        await quota.commit(db, task_id, len(result["text"]), {
            "chunks_total": result["chunks_total"],
            "fallback_chunks": result["fallback_chunks"],
            "models_used": result["models_used"],
            "estimated_cost_rub": result["estimated_cost_rub"],
        })

        return {
            "text": result["text"],
            "chunks_total": result["chunks_total"],
            "fallback_chunks": result["fallback_chunks"],
            "estimated_cost_rub": result["estimated_cost_rub"],
            "anchors_missing": result["anchors_missing"],
            "input_chars": billable,
            "available_chars": await quota.available_chars(db, user_id),
        }
    except quota.QuotaExceeded as exc:
        raise HTTPException(status_code=402, detail=f"Не хватает знаков: {exc.deficit}")
    finally:
        await db.close()


@app.get("/api/pro-plus/status")
async def api_pro_plus_status(request: Request):
    db = await get_db()
    try:
        user_id = await require_user_id(request, db)
        row = await quota.get_quota(db, user_id)
        if not row:
            await quota.ensure_quota_row(db, user_id)
            row = await quota.get_quota(db, user_id)
        return {
            "tier": row["tier"],
            "monthly_limit": row["monthly_limit"],
            "monthly_used": row["monthly_used"],
            "addon_balance": row["addon_balance"],
            "reserved_chars": row["reserved_chars"],
            "available_chars": await quota.available_chars(db, user_id),
            "period_ends_at": row["period_ends_at"],
            "has_access": await _pro_plus_access(db, user_id),
        }
    finally:
        await db.close()


@app.post("/api/admin/grant-pro-plus")
async def api_admin_grant_pro_plus(
    req: GrantProPlusRequest, authorization: str | None = Header(default=None)
):
    """Выдать уровень PRO+ без оплаты (админская ручная выдача для тестов)."""
    db = await get_db()
    try:
        await require_admin_session(db, authorization)
        cursor = await db.execute("SELECT id FROM users WHERE id = ?", (req.user_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Пользователь не найден")

        shift = f"+{req.days} days"
        await db.execute(
            """INSERT INTO user_quotas
                   (user_id, tier, monthly_limit, monthly_used, addon_balance, reserved_chars, period_ends_at, updated_at)
               VALUES (?, 'pro_plus', ?, 0, ?, 0, datetime('now', ?), CURRENT_TIMESTAMP)
               ON CONFLICT(user_id) DO UPDATE SET
                 tier = 'pro_plus',
                 monthly_limit = excluded.monthly_limit,
                 addon_balance = user_quotas.addon_balance + excluded.addon_balance,
                 period_ends_at = excluded.period_ends_at,
                 updated_at = CURRENT_TIMESTAMP""",
            (req.user_id, req.monthly_limit, req.addon_balance, shift),
        )
        await db.commit()

        row = await quota.get_quota(db, req.user_id)
        return {"ok": True, "quota": row}
    finally:
        await db.close()


@app.post("/api/admin/users/set-admin")
async def api_admin_set_admin(req: SetAdminRequest, authorization: str | None = Header(default=None)):
    db = await get_db()
    try:
        admin_id = await require_admin_session(db, authorization)
        if req.user_id == admin_id and not req.is_admin:
            raise HTTPException(status_code=400, detail="Нельзя снять права администратора с самого себя")
        cursor = await db.execute("SELECT id FROM users WHERE id = ?", (req.user_id,))
        if not await cursor.fetchone():
            raise HTTPException(status_code=404, detail="Пользователь не найден")
        await db.execute(
            "UPDATE users SET is_admin = ? WHERE id = ?",
            (1 if req.is_admin else 0, req.user_id),
        )
        await db.commit()
        return {"ok": True}
    finally:
        await db.close()
