"""Сервисный слой: единая бизнес-логика для ботов и API.

Все функции НЕ делают commit — коммитит вызывающий (как в lib/users.py, lib/orders.py).
Это позволяет вызывающему накопить несколько операций в одной транзакции.
"""

from lib.config import (
    FREE_LIMIT,
    FREE_TEXT_LIMIT,
    PAID_TEXT_LIMIT,
    GENERATE_MAX_CHARS,
    TOOLS,
    DAILY_FREE_TOKEN_BUDGET,
    FREE_TIER_REQUIRES_SOCIAL,
)
from lib.yandexgpt import humanize, run_tool, count_changes, DEFAULT_STYLE
from lib.users import get_or_create_user_by_telegram
from lib.alerts import alert_admin


class LimitExceeded(Exception):
    """Бесплатный лимит исчерпан, токенов нет."""


class FreeTierPaused(Exception):
    """Дневной потолок бесплатного тира исчерпан — бесплатные попытки на паузе.

    Платный тир при этом работает: потолок защищает от накрутки новыми
    аккаунтами, а не ограничивает тех, кто платит.
    """

    def __init__(self, spent: int, budget: int):
        self.spent = spent
        self.budget = budget
        super().__init__(f"бесплатный тир за сутки: {spent} из {budget} токенов")


class SocialLoginRequired(Exception):
    """Бесплатные попытки — только с привязанным Telegram или Яндексом.

    Так дешевле защищаться от накрутки: фермить соцаккаунты кратно дороже
    одноразовых почт. Оплаченные токены и подписка работают независимо.
    """


class SubscriptionRequired(Exception):
    """Платные инструменты доступны только при ДЕЙСТВУЮЩЕЙ подписке.

    Остаток токенов при этом сохраняется: после продления он снова доступен,
    но до продления перефразировка/суммаризация и остальные закрыты.
    """


async def has_active_subscription(db, user_id: str) -> bool:
    """Идёт ли оплаченный период подписки прямо сейчас.

    Та же формула, что в /api/subscription-status: статус `pro` И дата
    окончания в будущем. Пустой expires_at активной подпиской не считается.
    """
    cursor = await db.execute(
        """SELECT (status = 'pro' AND expires_at IS NOT NULL
                   AND expires_at > datetime('now')) AS active
             FROM subscriptions WHERE user_id = ?""",
        (user_id,),
    )
    row = await cursor.fetchone()
    return bool(row["active"]) if row else False


async def has_pro_access(db, user_id: str) -> bool:
    """Можно ли тратить токены и открывать платные инструменты.

    Активный период Pro ИЛИ наследие: старый handle_webhook ставил `status='pro'`
    без срока покупателям токен-пакетов, и их остаток должен остаться доступен.
    """
    cursor = await db.execute(
        """SELECT (status = 'pro' AND (
                       (expires_at IS NOT NULL AND expires_at > datetime('now'))
                       OR (expires_at IS NULL AND tokens_balance > 0)
                   )) AS allowed
             FROM subscriptions WHERE user_id = ?""",
        (user_id,),
    )
    row = await cursor.fetchone()
    return bool(row["allowed"]) if row else False


class TextTooLong(Exception):
    """Текст длиннее лимита для этой попытки.

    Лимит зависит от того, списывается ли попытка как бесплатная: бесплатная
    короче, чтобы её нельзя было потратить на целый реферат.
    """

    def __init__(self, length: int, limit: int, free: bool):
        self.length = length
        self.limit = limit
        self.free = free
        super().__init__(f"текст {length} знаков, лимит {limit}")


async def resolve_user_by_platform(
    db,
    platform: str,
    platform_user_id: str,
    username: str = "",
    first_name: str = "",
    ref_code: str | None = None,
) -> str:
    """Единая идентификация пользователя по платформе. Возвращает users.id."""
    if platform == "telegram":
        return await get_or_create_user_by_telegram(
            db, platform_user_id, username, first_name, ref_code
        )
    raise ValueError(f"Неизвестная платформа: {platform}")


async def get_usage(db, user_id: str) -> int:
    cursor = await db.execute(
        "SELECT COUNT(*) FROM usage WHERE user_id = ?", (user_id,)
    )
    return (await cursor.fetchone())[0]


async def get_balance(db, user_id: str) -> int:
    cursor = await db.execute(
        "SELECT tokens_balance FROM subscriptions WHERE user_id = ?", (user_id,)
    )
    row = await cursor.fetchone()
    return row["tokens_balance"] if row else 0


async def free_tokens_today(db) -> int:
    """Сколько токенов потрачено на бесплатные попытки за текущие сутки (UTC)."""
    cursor = await db.execute(
        "SELECT COALESCE(SUM(tokens_used), 0) FROM usage "
        "WHERE kind = 'free' AND created_at >= date('now')"
    )
    return (await cursor.fetchone())[0]


async def has_social_login(db, user_id: str) -> bool:
    """Привязан ли к аккаунту Telegram, Яндекс, Google или VK."""
    cursor = await db.execute(
        "SELECT telegram_id, yandex_id, google_id, vk_id FROM users WHERE id = ?", (user_id,)
    )
    row = await cursor.fetchone()
    if not row:
        return False
    return (
        bool(row["telegram_id"])
        or bool(row["yandex_id"])
        or bool(row["google_id"])
        or bool(row["vk_id"])
    )


async def attempt_kind(db, user_id: str) -> tuple[str, int, int]:
    """Чем будет оплачена следующая попытка: ('free' | 'paid', used, balance).

    Бросает LimitExceeded, если тратить нечем, и SocialLoginRequired, если
    бесплатные недоступны ТОЛЬКО из-за отсутствия привязки Telegram/Яндекса —
    тогда клиент покажет действие, а не «лимит исчерпан».
    """
    used = await get_usage(db, user_id)
    balance = await get_balance(db, user_id)
    social_ok = (not FREE_TIER_REQUIRES_SOCIAL) or await has_social_login(db, user_id)

    if used < FREE_LIMIT and social_ok:
        return "free", used, balance
    if balance > 0:
        # Токены пакетов тратить можно при активной Pro (или по наследию — см.
        # has_pro_access): остаток сохраняется на счету, но заморожен до продления.
        if await has_pro_access(db, user_id):
            return "paid", used, balance
        raise SubscriptionRequired()
    if used < FREE_LIMIT and not social_ok:
        raise SocialLoginRequired()
    raise LimitExceeded()


async def ensure_free_budget(db) -> None:
    """Дневной потолок бесплатного тира.

    Бросает FreeTierPaused и раз в сутки уведомляет владельца. Алерт живёт здесь,
    потому что проверка вызывается на каждый запрос — иначе был бы спам.
    """
    spent_today = await free_tokens_today(db)
    if spent_today < DAILY_FREE_TOKEN_BUDGET:
        return
    await alert_admin(
        "⏸ HomoText: достигнут дневной потолок бесплатного тира — "
        f"{spent_today:,} из {DAILY_FREE_TOKEN_BUDGET:,} токенов. "
        "Бесплатные попытки на паузе, платные работают.",
        key="free-budget",
    )
    raise FreeTierPaused(spent_today, DAILY_FREE_TOKEN_BUDGET)


async def run_tool_for_user(
    db,
    user_id: str,
    tool: str,
    text: str,
    style: str | None = None,
    extra: str | None = None,
    topic: str | None = None,
    discipline: str | None = None,
) -> dict:
    """Запустить инструмент текстовой студии с учётом баланса и лимитов.

    Бесплатный тир — только у `humanize` (5 попыток, короткий вход). Остальные
    инструменты доступны только при наличии баланса токенов.

    Возвращает dict с ключом `humanized` (основной вывод) и, в зависимости от
    инструмента, `changes` / `score` / `reasons` / `issues` / `changes_made` /
    `style_label`, плюс учётные `free_remaining` / `tokens_balance` / `tool`.
    """
    if tool not in TOOLS:
        tool = "humanize"

    # Платные инструменты — только при действующей подписке (или по наследию,
    # см. has_pro_access). Остаток токенов сохраняется на счёту, но доступ
    # закрыт до продления.
    if tool != "humanize" and not await has_pro_access(db, user_id):
        raise SubscriptionRequired()

    kind, used, balance = await attempt_kind(db, user_id)

    # Бесплатно — только очеловечивание. Для прочих инструментов бесплатная
    # ветка не применяется: если токенов нет — ошибка, если есть — платно.
    if tool != "humanize" and kind == "free":
        if balance <= 0:
            raise LimitExceeded()
        kind = "paid"

    free_attempt = kind == "free"

    if free_attempt:
        await ensure_free_budget(db)

    limit = FREE_TEXT_LIMIT if free_attempt else PAID_TEXT_LIMIT
    if len(text) > limit:
        raise TextTooLong(len(text), limit, free_attempt)

    if tool == "humanize":
        result = await humanize(text, style=style or DEFAULT_STYLE, extra=extra, discipline=discipline)
        output = {
            "humanized": result["humanized"],
            "tokens_used": result["tokens_used"],
            "changes_made": count_changes(text, result["humanized"]),
            "style_label": result["style"],
        }
    else:
        res = await run_tool(tool, text, extra=extra, topic=topic)
        output = {"humanized": res["text"], "tokens_used": res["tokens_used"]}
        for key in ("changes", "score", "reasons", "issues"):
            if key in res:
                output[key] = res[key]
        # generate: потолок длины вывода, чтобы не сжигать баланс без спроса.
        if tool == "generate" and len(output["humanized"]) > GENERATE_MAX_CHARS:
            output["humanized"] = output["humanized"][:GENERATE_MAX_CHARS].rstrip()

    tokens_used = output["tokens_used"]

    await db.execute(
        "INSERT INTO usage (user_id, input_length, tokens_used, kind, tool) VALUES (?, ?, ?, ?, ?)",
        (user_id, len(text), tokens_used, "free" if free_attempt else "paid", tool),
    )

    free_remaining = None
    new_balance = None
    if kind == "paid":
        new_balance = max(0, balance - tokens_used)
        await db.execute(
            "UPDATE subscriptions SET tokens_balance = ? WHERE user_id = ?",
            (new_balance, user_id),
        )
    else:
        free_remaining = FREE_LIMIT - used - 1

    output["free_remaining"] = free_remaining
    output["tokens_balance"] = new_balance
    output["tool"] = tool
    return output


async def humanize_for_user(
    db,
    user_id: str,
    text: str,
    style: str,
    extra: str | None = None,
    discipline: str | None = None,
) -> dict:
    """Очеловечивание — частный случай `run_tool_for_user` (обратная совместимость)."""
    return await run_tool_for_user(
        db, user_id, "humanize", text, style=style, extra=extra, discipline=discipline
    )


async def credit_tokens(
    db,
    user_id: str,
    tokens: int,
    is_subscription: bool = False,
) -> None:
    """Начислить токены (и, для подписки, продлить её). Без commit."""
    if is_subscription:
        await db.execute(
            """INSERT INTO subscriptions (user_id, status, tokens_balance, subscribed_at, expires_at)
               VALUES (?, 'pro', ?, CURRENT_TIMESTAMP, datetime('now', '+30 days'))
               ON CONFLICT(user_id) DO UPDATE SET
               status = 'pro',
               tokens_balance = tokens_balance + ?,
               subscribed_at = CURRENT_TIMESTAMP,
               expires_at = datetime('now', '+30 days')""",
            (user_id, tokens, tokens),
        )
    else:
        # Доппакет: только токены. Статус/срок подписки не трогаем — иначе
        # получается «pro» без expires_at (подписка не активна, а статус врёт).
        await db.execute(
            """INSERT INTO subscriptions (user_id, tokens_balance, subscribed_at)
               VALUES (?, ?, CURRENT_TIMESTAMP)
               ON CONFLICT(user_id) DO UPDATE SET
               tokens_balance = tokens_balance + ?,
               subscribed_at = CURRENT_TIMESTAMP""",
            (user_id, tokens, tokens),
        )
