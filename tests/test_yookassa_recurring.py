"""ЮKassa: флаг рекуррента (магазину может быть не разрешён) и лимит Idempotence-Key."""

from types import SimpleNamespace

import pytest

pytest.importorskip("yookassa")  # пакет есть на сервере; локально модуль пропускается

from lib import yookassa_client as yk


async def test_recurring_key_fits_yookassa_limit(db, make_user, monkeypatch):
    """Ключ идемпотентности автоплатежа ≤ 64 символов (иначе ЮKassa 400)."""
    uid = await make_user(balance=0, sub_active=True)
    await db.execute(
        "UPDATE subscriptions SET payment_method_id = 'pm-1', "
        "expires_at = datetime('now', '-1 hour') WHERE user_id = ?",
        (uid,),
    )
    await db.commit()

    captured = {}

    def fake_create(payload, idempotency_key=None):
        captured["key"] = idempotency_key
        captured["payload"] = payload
        return SimpleNamespace(id="pay-1")

    async def fake_notify(user_id, text):
        pass

    monkeypatch.setattr(yk, "RECURRING_ENABLED", True)
    monkeypatch.setattr(yk, "notify_user", fake_notify)
    monkeypatch.setattr(yk.Payment, "create", fake_create)

    results = await yk.charge_recurring_subscriptions()

    assert captured["key"] and len(captured["key"]) <= 64
    assert "receipt" in captured["payload"]
    assert results and results[0]["status"] == "charged"


async def test_recurring_disabled_returns_empty(db, make_user, monkeypatch):
    uid = await make_user(balance=0, sub_active=True)
    await db.execute(
        "UPDATE subscriptions SET payment_method_id = 'pm-1', "
        "expires_at = datetime('now', '-1 hour') WHERE user_id = ?",
        (uid,),
    )
    await db.commit()

    called = []
    monkeypatch.setattr(yk, "RECURRING_ENABLED", False)
    monkeypatch.setattr(yk.Payment, "create", lambda *a, **k: called.append(1))

    assert await yk.charge_recurring_subscriptions() == []
    assert called == []


def test_create_payment_omits_save_card_when_recurring_off(monkeypatch):
    captured = {}

    def fake_create(payload, idempotency_key=None):
        captured["payload"] = payload
        return SimpleNamespace(id="pay-1")

    monkeypatch.setattr(yk, "RECURRING_ENABLED", False)
    monkeypatch.setattr(yk.Payment, "create", fake_create)

    yk.create_payment("u1", "https://homotext.ru/pay", "pro", email="a@b.c")

    assert "save_payment_method" not in captured["payload"]
    assert "receipt" in captured["payload"]


def test_create_payment_saves_card_when_recurring_on(monkeypatch):
    captured = {}

    def fake_create(payload, idempotency_key=None):
        captured["payload"] = payload
        return SimpleNamespace(id="pay-1")

    monkeypatch.setattr(yk, "RECURRING_ENABLED", True)
    monkeypatch.setattr(yk.Payment, "create", fake_create)

    yk.create_payment("u1", "https://homotext.ru/pay", "pro", email="a@b.c")

    assert captured["payload"].get("save_payment_method") is True
