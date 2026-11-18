"""Статус подписки пользователя на бота: 'active' | 'blocked'.

Обновляется по последнему достоверному сигналу:
- любой апдейт от пользователя в боте → 'active' (см. bot.on_any_update);
- ответ 403 на отправку сообщения → 'blocked' (см. lib/telegram_send).
"""

from lib.database import get_db


async def _set_status(telegram_id, status: str) -> None:
    tg = str(telegram_id or "").strip()
    if not tg:
        return
    db = await get_db()
    try:
        await db.execute(
            "UPDATE users SET bot_status = ? WHERE telegram_id = ?", (status, tg)
        )
        await db.commit()
    except Exception:
        pass
    finally:
        await db.close()


async def mark_active(telegram_id) -> None:
    await _set_status(telegram_id, "active")


async def mark_blocked(telegram_id) -> None:
    await _set_status(telegram_id, "blocked")
