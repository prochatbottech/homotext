"""API-слой PRO+: гейт «только админ/выданный уровень», 402, админская выдача.

Импорт app тянет yookassa — на машинах без пакета тест скипается (как и другие
yookassa-тесты). Пайплайн подменяется фейком, чтобы не ходить в сеть.
"""

import pytest

yookassa = pytest.importorskip("yookassa")

from fastapi.testclient import TestClient  # noqa: E402

import app as app_module  # noqa: E402
from lib import database  # noqa: E402


class FakePipeline:
    async def process(self, text):
        return {
            "text": "переписанный текст",
            "chunks_total": 1,
            "fallback_chunks": 0,
            "models_used": {},
            "estimated_cost_rub": 0.1,
            "anchors_missing": [],
            "anchors_total": 0,
        }


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(database, "DB_PATH", str(tmp_path / "test.db"))
    monkeypatch.setattr(app_module.pro_plus, "ProPlusPipeline", lambda: FakePipeline())
    with TestClient(app_module.app) as c:
        yield c


def _mk_user(user_id, *, is_admin=0):
    import asyncio

    async def run():
        db = await database.get_db()
        try:
            await db.execute(
                "INSERT INTO users (id, email, referral_code, is_admin) VALUES (?, ?, ?, ?)",
                (user_id, f"{user_id}@t.test", "ref" + user_id[-4:], is_admin),
            )
            await db.execute(
                "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', '+1 day'))",
                (f"tok-{user_id}", user_id),
            )
            await db.commit()
        finally:
            await db.close()

    asyncio.run(run())


def _grant_quota(user_id, *, tier="pro_plus", monthly=10000, addon=0):
    import asyncio

    async def run():
        db = await database.get_db()
        try:
            await db.execute(
                """INSERT INTO user_quotas (user_id, tier, monthly_limit, monthly_used, addon_balance, reserved_chars, period_ends_at)
                   VALUES (?, ?, ?, 0, ?, 0, datetime('now', '+30 days'))
                   ON CONFLICT(user_id) DO UPDATE SET tier=?, monthly_limit=?, addon_balance=?""",
                (user_id, tier, monthly, addon, tier, monthly, addon),
            )
            await db.commit()
        finally:
            await db.close()

    asyncio.run(run())


def test_pro_plus_forbidden_without_access(client):
    _mk_user("u1")
    r = client.post(
        "/api/pro-plus/humanize",
        json={"text": "текст"},
        headers={"Authorization": "Bearer tok-u1"},
    )
    assert r.status_code == 403


def test_pro_plus_ok_with_grant(client):
    _mk_user("u2")
    _grant_quota("u2")
    r = client.post(
        "/api/pro-plus/humanize",
        json={"text": "достаточно длинный текст"},
        headers={"Authorization": "Bearer tok-u2"},
    )
    assert r.status_code == 200
    body = r.json()
    assert body["text"] == "переписанный текст"
    assert body["chunks_total"] == 1


def test_pro_plus_402_on_deficit(client):
    _mk_user("u3")
    _grant_quota("u3", monthly=300, addon=0)
    r = client.post(
        "/api/pro-plus/humanize",
        json={"text": "а" * 500},
        headers={"Authorization": "Bearer tok-u3"},
    )
    assert r.status_code == 402
    assert "Не хватает знаков" in r.json()["detail"]


def test_pro_plus_status(client):
    _mk_user("u4")
    _grant_quota("u4", monthly=5000)
    r = client.get("/api/pro-plus/status", headers={"Authorization": "Bearer tok-u4"})
    assert r.status_code == 200
    body = r.json()
    assert body["tier"] == "pro_plus"
    assert body["has_access"] is True


def test_admin_grant_pro_plus(client):
    _mk_user("admin1", is_admin=1)
    _mk_user("u5")
    r = client.post(
        "/api/admin/grant-pro-plus",
        json={"user_id": "u5", "monthly_limit": 100000, "addon_balance": 5000, "days": 30},
        headers={"Authorization": "Bearer tok-admin1"},
    )
    assert r.status_code == 200
    assert r.json()["ok"] is True
    assert r.json()["quota"]["tier"] == "pro_plus"
    assert r.json()["quota"]["monthly_limit"] == 100000
    assert r.json()["quota"]["addon_balance"] == 5000
