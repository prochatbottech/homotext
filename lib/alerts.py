"""Алерты владельцу в Telegram (best-effort).

Раз в сутки на ключ: алерт шлётся из проверки, которая вызывается на каждый
запрос, иначе владелец получил бы сотни сообщений. Транспорт с обходом
блокировки — lib/telegram_send.py.
"""

import logging
from datetime import date

from lib.config import ALERT_TELEGRAM_ID
from lib.telegram_send import send_message

# Уже отправленные сегодня алерты: ключ → дата.
_last_alert: dict[str, date] = {}


async def alert_admin(text: str, key: str = "default") -> None:
    """Отправить владельцу сообщение, не чаще одного раза в сутки на ключ."""
    if not ALERT_TELEGRAM_ID:
        return

    today = date.today()
    if _last_alert.get(key) == today:
        return
    _last_alert[key] = today

    if not await send_message(ALERT_TELEGRAM_ID, text):
        logging.getLogger(__name__).warning("Алерт владельцу не доставлен: %s", text)
