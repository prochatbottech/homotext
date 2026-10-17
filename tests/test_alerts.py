"""Алерты владельцу: раз в сутки и только когда задан telegram-id."""

import lib.alerts as alerts


async def test_alert_sent_once_per_day(monkeypatch):
    monkeypatch.setattr(alerts, "BOT_TOKEN", "123:test")
    monkeypatch.setattr(alerts, "ALERT_TELEGRAM_ID", "42")
    alerts._last_alert.clear()

    sent: list[str] = []

    async def fake_send(text: str) -> bool:
        sent.append(text)
        return True

    monkeypatch.setattr(alerts, "_send", fake_send)

    await alerts.alert_admin("первое", key="k")
    await alerts.alert_admin("второе", key="k")  # тот же день — не шлём
    await alerts.alert_admin("другой ключ", key="k2")

    assert sent == ["первое", "другой ключ"]


async def test_alert_disabled_without_telegram_id(monkeypatch):
    monkeypatch.setattr(alerts, "BOT_TOKEN", "123:test")
    monkeypatch.setattr(alerts, "ALERT_TELEGRAM_ID", "")
    alerts._last_alert.clear()

    sent: list[str] = []

    async def fake_send(text: str) -> bool:
        sent.append(text)
        return True

    monkeypatch.setattr(alerts, "_send", fake_send)

    await alerts.alert_admin("не должно уйти", key="k3")
    assert sent == []


async def test_alert_disabled_without_bot_token(monkeypatch):
    monkeypatch.setattr(alerts, "BOT_TOKEN", "")
    monkeypatch.setattr(alerts, "ALERT_TELEGRAM_ID", "42")
    alerts._last_alert.clear()

    sent: list[str] = []

    async def fake_send(text: str) -> bool:
        sent.append(text)
        return True

    monkeypatch.setattr(alerts, "_send", fake_send)

    await alerts.alert_admin("не должно уйти", key="k4")
    assert sent == []
