"""Google OAuth: сборка authorize-URL и обмен кода на профиль."""

import pytest

from lib import google_oauth


def test_not_configured_without_secret(monkeypatch):
    monkeypatch.setattr(google_oauth, "GOOGLE_CLIENT_ID", "")
    monkeypatch.setattr(google_oauth, "GOOGLE_CLIENT_SECRET", "")
    assert google_oauth.google_configured() is False


def test_configured(monkeypatch):
    monkeypatch.setattr(google_oauth, "GOOGLE_CLIENT_ID", "cid")
    monkeypatch.setattr(google_oauth, "GOOGLE_CLIENT_SECRET", "sec")
    assert google_oauth.google_configured() is True


def test_build_authorize_url(monkeypatch):
    monkeypatch.setattr(google_oauth, "GOOGLE_CLIENT_ID", "cid")
    monkeypatch.setattr(google_oauth, "GOOGLE_REDIRECT_URI", "https://x/auth-callback")
    url = google_oauth.build_authorize_url("login.abc")
    assert "accounts.google.com/o/oauth2/v2/auth" in url
    assert "client_id=cid" in url
    assert "scope=openid+email+profile" in url
    assert "state=login.abc" in url
    assert "redirect_uri=https%3A%2F%2Fx%2Fauth-callback" in url


class FakeResponse:
    def __init__(self, json_data):
        self._json = json_data

    def raise_for_status(self):
        pass

    def json(self):
        return self._json


class FakeClient:
    def __init__(self, **kwargs):
        self.calls = []

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        return None

    async def post(self, url, data=None):
        self.calls.append(("post", url, data))
        return FakeResponse({"access_token": "at"})

    async def get(self, url, headers=None):
        self.calls.append(("get", url, headers))
        return FakeResponse(
            {"sub": "123", "email": "x@gmail.com", "given_name": "X"}
        )


async def test_fetch_profile(monkeypatch):
    fake = FakeClient()
    monkeypatch.setattr(google_oauth.httpx, "AsyncClient", lambda **kw: fake)

    profile = await google_oauth.fetch_google_profile("code")

    assert profile["sub"] == "123"
    assert fake.calls[0][0] == "post"
    assert fake.calls[1][0] == "get"
    # Google требует redirect_uri в token-запросе — в отличие от Яндекса.
    assert fake.calls[0][2]["redirect_uri"]
    assert fake.calls[0][2]["grant_type"] == "authorization_code"


async def test_fetch_profile_without_token(monkeypatch):
    class NoToken(FakeClient):
        async def post(self, url, data=None):
            self.calls.append(("post", url, data))
            return FakeResponse({})

    fake = NoToken()
    monkeypatch.setattr(google_oauth.httpx, "AsyncClient", lambda **kw: fake)

    with pytest.raises(ValueError):
        await google_oauth.fetch_google_profile("code")
