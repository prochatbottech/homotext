"""Уведомления владельцу в Telegram (best-effort).

Почему через прокси: api.telegram.org с сервера напрямую недоступен — бот ходит
через SOCKS5. Здесь тот же перебор PROXY_URLS, что и в bot.py:RotatingRequest.

Почему раз в сутки: алерт шлётся из места, которое вызывается на каждый запрос
(проверка дневного потолка), иначе владелец получил бы сотни сообщений.
"""

import logging
from datetime import date

import httpx

from lib.config import ALERT_TELEGRAM_ID, BOT_TOKEN, PROXY_URLS

# Уже отправленные сегодня алерты: ключ → дата.
_last_alert: dict[str, date] = {}


async def _send(text: str) -> bool:
    """POST в Bot API через первый рабочий канал (прямой или прокси)."""
    payload = {"chat_id": ALERT_TELEGRAM_ID, "text": text}
    url = f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage"
    for proxy in (None, *PROXY_URLS):
        try:
            kwargs = {"timeout": 10}
            if proxy:
                kwargs["proxy"] = proxy
            async with httpx.AsyncClient(**kwargs) as client:
                response = await client.post(url, json=payload)
            if response.status_code == 200:
                return True
        except Exception:
            continue
    return False


async def alert_admin(text: str, key: str = "default") -> None:
    """Отправить владельцу сообщение, не чаще одного раза в сутки на ключ."""
    if not BOT_TOKEN or not ALERT_TELEGRAM_ID:
        return

    today = date.today()
    if _last_alert.get(key) == today:
        return
    _last_alert[key] = today

    if not await _send(text):
        logging.getLogger(__name__).warning("Алерт владельцу не доставлен: %s", text)
