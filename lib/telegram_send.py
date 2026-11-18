"""Транспорт Telegram Bot API с обходом блокировки.

api.telegram.org с сервера напрямую недоступен — нужен SOCKS5 из PROXY_URLS
(тот же набор, что использует бот). Без прокси отправка молча не проходит:
именно из-за этого уведомления о рекуррентных списаниях не доходили.

Перебираем «прямой → прокси по очереди» и возвращаем False, если не вышло
ни одним каналом: отправка нигде не критична для основного потока.
"""

import httpx

from lib.config import BOT_TOKEN, PROXY_URLS
from lib.bot_presence import mark_active, mark_blocked


async def send_message(chat_id: str | int, text: str) -> bool:
    if not BOT_TOKEN or not chat_id:
        return False

    payload = {"chat_id": chat_id, "text": text}
    url = f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage"
    for proxy in (None, *PROXY_URLS):
        try:
            kwargs = {"timeout": 10}
            if proxy:
                kwargs["proxy"] = proxy
            async with httpx.AsyncClient(**kwargs) as client:
                response = await client.post(url, json=payload)
            if response.status_code == 200:
                await mark_active(chat_id)
                return True
            if response.status_code == 403:
                # Пользователь заблокировал бота — дальше пробовать прокси смысла нет.
                await mark_blocked(chat_id)
                return False
        except Exception:
            continue
    return False
