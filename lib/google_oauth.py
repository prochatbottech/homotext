"""Быстрый вход через Google (OAuth 2.0, accounts.google.com).

Зеркало lib/yandex_oauth.py, но для международных пользователей. Профиль берём
из OpenID Connect userinfo: `sub` — стабильный google_id, `email` и `given_name`.
В отличие от Яндекса, Google требует передавать redirect_uri и в token-запросе.
"""

from urllib.parse import urlencode

import httpx

from lib.config import (
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_REDIRECT_URI,
)

AUTHORIZE_URL = "https://accounts.google.com/o/oauth2/v2/auth"
TOKEN_URL = "https://oauth2.googleapis.com/token"
INFO_URL = "https://openidconnect.googleapis.com/v1/userinfo"
SCOPES = "openid email profile"


def google_configured() -> bool:
    return bool(GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET)


def build_authorize_url(state: str = "") -> str:
    params = {
        "response_type": "code",
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": GOOGLE_REDIRECT_URI,
        "scope": SCOPES,
    }
    if state:
        params["state"] = state
    return f"{AUTHORIZE_URL}?{urlencode(params)}"


async def fetch_google_profile(code: str) -> dict:
    """Обменять authorization code на токен и вернуть профиль из userinfo."""
    async with httpx.AsyncClient(timeout=15) as client:
        token_res = await client.post(
            TOKEN_URL,
            data={
                "grant_type": "authorization_code",
                "code": code,
                "client_id": GOOGLE_CLIENT_ID,
                "client_secret": GOOGLE_CLIENT_SECRET,
                "redirect_uri": GOOGLE_REDIRECT_URI,
            },
        )
        token_res.raise_for_status()
        access_token = token_res.json().get("access_token", "")
        if not access_token:
            raise ValueError("Google не вернул access_token")

        info_res = await client.get(
            INFO_URL, headers={"Authorization": f"Bearer {access_token}"}
        )
        info_res.raise_for_status()
        return info_res.json()
