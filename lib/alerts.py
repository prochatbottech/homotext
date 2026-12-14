"""Алерты владельцу в Telegram (best-effort).

Раз в сутки на ключ: алерт шлётся из проверки, которая вызывается на каждый
запрос, иначе владелец получил бы сотни сообщений. Транспорт с обходом
блокировки — lib/telegram_send.py.
"""

import logging
import time
from datetime import date

from lib.config import ALERT_TELEGRAM_ID
from lib.telegram_send import send_message

# Уже отправленные сегодня алерты: ключ → дата.
_last_alert: dict[str, date] = {}

# Окно подавления повторов для алертов об ошибках (одна и та же ошибка не
# должна приходить чаще, чем раз в 15 минут, даже если сбой массовый).
ERROR_COOLDOWN_SECONDS = 15 * 60
_last_error: dict[str, float] = {}
_suppressed: dict[str, int] = {}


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


async def alert_error(
    kind: str, text: str, cooldown_seconds: int = ERROR_COOLDOWN_SECONDS
) -> None:
    """Алерт об ошибке у пользователей: сразу, но с окном подавления на вид.

    Ошибки надо видеть сразу (в отличие от суточного alert_admin), но при
    массовом сбое нельзя получать по сообщению на каждый запрос: первое событие
    вида уходит немедленно, повторы внутри окна считаются и сообщаются одним
    счётчиком в следующем сообщении.
    """
    if not ALERT_TELEGRAM_ID:
        return

    now = time.monotonic()
    last = _last_error.get(kind)
    if last is not None and now - last < cooldown_seconds:
        _suppressed[kind] = _suppressed.get(kind, 0) + 1
        return

    skipped = _suppressed.pop(kind, 0)
    _last_error[kind] = now

    body = f"⚠️ HomoText: {text}"
    if skipped:
        body += f"\nПовторов за {cooldown_seconds // 60} мин: ещё {skipped} (не дублирую)."

    if not await send_message(ALERT_TELEGRAM_ID, body):
        logging.getLogger(__name__).warning("Алерт об ошибке не доставлен (%s): %s", kind, text)
