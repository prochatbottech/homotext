"""Подпись Telegram: initData (Mini App) и Login Widget, плюс пароли.

Тест на initData — регрессия к багу, из-за которого Mini App отвечал 401
всем, у кого в профиле нелатиница: Telegram подписывает значения в сыром
(percent-encoded) виде, а проверка когда-то собирала строку только из
декодированных значений.
"""

import hashlib
import hmac
import json
import time
from urllib.parse import quote

import pytest

from lib import auth

BOT_TOKEN = "123456:TEST-TOKEN"


def make_init_data(
    *,
    sign_raw: bool = True,
    include_signature: bool = True,
    tamper: bool = False,
    age_seconds: int = 0,
    bot_token: str = BOT_TOKEN,
    user: dict | None = None,
) -> str:
    """Собрать initData так, как это делает Telegram.

    sign_raw=True — подписываем СЫРЫЕ (percent-encoded) значения (так делает
    реальный клиент); False — декодированные.
    """
    # None — взять профиль по умолчанию; {} — намеренно пустой user.
    payload_user = (
        {"id": 5439779879, "first_name": "ПРО", "username": "PR0_chatbot", "language_code": "ru"}
        if user is None
        else user
    )
    decoded = {
        "query_id": "AAHtest",
        "user": json.dumps(payload_user, separators=(",", ":"), ensure_ascii=False),
        "auth_date": str(int(time.time()) - age_seconds),
        "chat_instance": "42",
        "chat_type": "private",
        "signature": "ed25519-signature",
    }
    encoded = {k: quote(str(v), safe="") for k, v in decoded.items()}

    source = encoded if sign_raw else decoded
    items = {
        k: v
        for k, v in source.items()
        if k != "hash" and (not include_signature or k != "signature")
    }
    check_string = "\n".join(f"{k}={v}" for k, v in sorted(items.items()))
    secret = hmac.new(b"WebAppData", bot_token.encode(), hashlib.sha256).digest()
    digest = hmac.new(secret, check_string.encode(), hashlib.sha256).hexdigest()
    if tamper:
        digest = "0" * len(digest)

    body = "&".join(f"{k}={encoded[k]}" for k in encoded)
    return f"{body}&hash={digest}"


# ── initData: положительные сценарии ──────────────────────────────────────


@pytest.mark.parametrize("sign_raw", [True, False])
@pytest.mark.parametrize("include_signature", [True, False])
def test_init_data_accepted(sign_raw: bool, include_signature: bool):
    raw = make_init_data(sign_raw=sign_raw, include_signature=include_signature)
    user = auth.verify_telegram_init_data(raw, BOT_TOKEN)
    assert user is not None
    assert str(user["id"]) == "5439779879"
    # Кириллица должна пережить разбор (именно на ней ломался старый код).
    assert user["first_name"] == "ПРО"


def test_init_data_raw_signing_regression():
    """Ровно тот случай, что давал 401 в проде: подпись по сырым значениям."""
    raw = make_init_data(sign_raw=True)
    # Декодированная строка тут не совпадёт с подписью — проверка обязана
    # попробовать сырой вариант и принять его.
    assert auth.verify_telegram_init_data(raw, BOT_TOKEN) is not None


# ── initData: отрицательные сценарии ──────────────────────────────────────


def test_init_data_tampered_hash_rejected():
    assert auth.verify_telegram_init_data(make_init_data(tamper=True), BOT_TOKEN) is None


def test_init_data_wrong_bot_token_rejected():
    assert auth.verify_telegram_init_data(make_init_data(), "999:OTHER-TOKEN") is None


def test_init_data_stale_rejected():
    two_days = 2 * 24 * 3600
    assert auth.verify_telegram_init_data(make_init_data(age_seconds=two_days), BOT_TOKEN) is None


def test_init_data_empty_rejected():
    assert auth.verify_telegram_init_data("", BOT_TOKEN) is None


def test_init_data_without_hash_rejected():
    raw = make_init_data().split("&hash=")[0]
    assert auth.verify_telegram_init_data(raw, BOT_TOKEN) is None


def test_init_data_without_user_rejected():
    user = {}  # нет id → пользователя не вернём
    assert auth.verify_telegram_init_data(make_init_data(user=user), BOT_TOKEN) is None


def test_init_data_malformed_user_json_rejected():
    raw = make_init_data()
    # Ломаем JSON внутри user, но оставляем структуру запроса.
    broken = raw.replace(quote('"id"', safe=""), quote("id", safe=""), 1)
    assert auth.verify_telegram_init_data(broken, BOT_TOKEN) is None


# ── Login Widget ──────────────────────────────────────────────────────────


def make_widget_data(**overrides) -> dict:
    data = {
        "id": "5439779879",
        "first_name": "ПРО",
        "username": "PR0_chatbot",
        "auth_date": str(int(time.time())),
    }
    data.update(overrides)
    check_string = "\n".join(f"{k}={v}" for k, v in sorted(data.items()))
    secret = hashlib.sha256(BOT_TOKEN.encode()).digest()
    data["hash"] = hmac.new(secret, check_string.encode(), hashlib.sha256).hexdigest()
    return data


def test_widget_valid():
    assert auth.verify_telegram_auth(make_widget_data(), BOT_TOKEN) is True


def test_widget_bad_hash():
    data = make_widget_data()
    data["hash"] = "0" * 64
    assert auth.verify_telegram_auth(data, BOT_TOKEN) is False


def test_widget_stale():
    old = make_widget_data(auth_date=str(int(time.time()) - 2 * 24 * 3600))
    assert auth.verify_telegram_auth(old, BOT_TOKEN) is False


def test_widget_no_hash():
    data = make_widget_data()
    data.pop("hash")
    assert auth.verify_telegram_auth(data, BOT_TOKEN) is False


# ── Пароли ────────────────────────────────────────────────────────────────


def test_password_roundtrip():
    stored = auth.hash_password("s3cret-pass")
    assert auth.verify_password("s3cret-pass", stored) is True
    assert auth.verify_password("wrong-pass", stored) is False


def test_password_hash_is_salted():
    first = auth.hash_password("same-password")
    second = auth.hash_password("same-password")
    assert first != second  # соль разная
    assert auth.verify_password("same-password", first)
    assert auth.verify_password("same-password", second)


def test_password_malformed_stored_value():
    assert auth.verify_password("x", "не-хеш") is False
