"""Сервисный слой: единая бизнес-логика для ботов и API.

Все функции НЕ делают commit — коммитит вызывающий (как в lib/users.py, lib/orders.py).
Это позволяет вызывающему накопить несколько операций в одной транзакции.
"""

from lib.config import FREE_LIMIT, FREE_TEXT_LIMIT, PAID_TEXT_LIMIT, DAILY_FREE_TOKEN_BUDGET
from lib.yandexgpt import humanize, count_changes
from lib.users import get_or_create_user_by_telegram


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


async def humanize_for_user(
    db,
    user_id: str,
    text: str,
    style: str,
    extra: str | None = None,
) -> dict:
    """Очеловечить текст с учётом лимита и баланса пользователя.

    user_id обязателен: бесплатные попытки считаются аккаунту, анонимного
    доступа нет — иначе лимит обходится очисткой localStorage в браузере.
    Возвращает словарь: humanized / changes_made / tokens_used /
    free_remaining / tokens_balance / style_label.
    """
    used = await get_usage(db, user_id)
    balance = await get_balance(db, user_id)
    if used >= FREE_LIMIT and balance <= 0:
        raise LimitExceeded()

    # Бесплатная попытка короче платной: она показывает качество на абзаце,
    # но не заменяет покупку тому, кому нужен документ целиком.
    free_attempt = used < FREE_LIMIT

    # Дневной потолок: накрутка новыми аккаунтами упирается в него, платные — нет.
    if free_attempt:
        spent_today = await free_tokens_today(db)
        if spent_today >= DAILY_FREE_TOKEN_BUDGET:
            raise FreeTierPaused(spent_today, DAILY_FREE_TOKEN_BUDGET)

    limit = FREE_TEXT_LIMIT if free_attempt else PAID_TEXT_LIMIT
    if len(text) > limit:
        raise TextTooLong(len(text), limit, free_attempt)

    result = await humanize(text, style=style, extra=extra)
    tokens_used = result["tokens_used"]

    await db.execute(
        "INSERT INTO usage (user_id, input_length, tokens_used, kind) VALUES (?, ?, ?, ?)",
        (user_id, len(text), tokens_used, "free" if free_attempt else "paid"),
    )

    free_remaining = None
    new_balance = None
    if used >= FREE_LIMIT:
        new_balance = max(0, balance - tokens_used)
        await db.execute(
            "UPDATE subscriptions SET tokens_balance = ? WHERE user_id = ?",
            (new_balance, user_id),
        )
    else:
        free_remaining = FREE_LIMIT - used - 1

    return {
        "humanized": result["humanized"],
        "changes_made": count_changes(text, result["humanized"]),
        "tokens_used": tokens_used,
        "free_remaining": free_remaining,
        "tokens_balance": new_balance,
        "style_label": result["style"],
    }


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
        await db.execute(
            """INSERT INTO subscriptions (user_id, status, tokens_balance, subscribed_at)
               VALUES (?, 'pro', ?, CURRENT_TIMESTAMP)
               ON CONFLICT(user_id) DO UPDATE SET
               status = 'pro',
               tokens_balance = tokens_balance + ?,
               subscribed_at = CURRENT_TIMESTAMP""",
            (user_id, tokens, tokens),
        )
