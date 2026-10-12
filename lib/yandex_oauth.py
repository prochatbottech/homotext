"""Быстрый вход через Яндекс (OAuth 2.0, oauth.yandex.ru)."""

from urllib.parse import urlencode

import httpx

from lib.config import (
    YANDEX_OAUTH_CLIENT_ID,
    YANDEX_OAUTH_CLIENT_SECRET,
    YANDEX_OAUTH_REDIRECT_URI,
)

AUTHORIZE_URL = "https://oauth.yandex.ru/authorize"
TOKEN_URL = "https://oauth.yandex.ru/token"
INFO_URL = "https://login.yandex.ru/info"


def yandex_configured() -> bool:
    return bool(YANDEX_OAUTH_CLIENT_ID and YANDEX_OAUTH_CLIENT_SECRET)


def build_authorize_url(state: str = "") -> str:
    params = {
        "response_type": "code",
        "client_id": YANDEX_OAUTH_CLIENT_ID,
        "redirect_uri": YANDEX_OAUTH_REDIRECT_URI,
    }
    if state:
        params["state"] = state
    return f"{AUTHORIZE_URL}?{urlencode(params)}"


async def fetch_yandex_profile(code: str) -> dict:
    """Обменять authorization code на токен и вернуть профиль пользователя."""
    async with httpx.AsyncClient(timeout=15) as client:
        token_res = await client.post(
            TOKEN_URL,
            data={
                "grant_type": "authorization_code",
                "code": code,
                "client_id": YANDEX_OAUTH_CLIENT_ID,
                "client_secret": YANDEX_OAUTH_CLIENT_SECRET,
            },
        )
        token_res.raise_for_status()
        access_token = token_res.json().get("access_token", "")
        if not access_token:
            raise ValueError("Яндекс не вернул access_token")

        info_res = await client.get(
            INFO_URL,
            params={"format": "json"},
            headers={"Authorization": f"OAuth {access_token}"},
        )
        info_res.raise_for_status()
        return info_res.json()
