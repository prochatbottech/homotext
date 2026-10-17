"""Алерты владельцу: раз в сутки, только когда задан telegram-id, ошибки не летят наружу."""

import lib.alerts as alerts


async def test_alert_sent_once_per_day(monkeypatch):
    monkeypatch.setattr(alerts, "ALERT_TELEGRAM_ID", "42")
    alerts._last_alert.clear()

    sent: list[tuple[str, str]] = []

    async def fake_send(chat_id, text):
        sent.append((str(chat_id), text))
        return True

    monkeypatch.setattr(alerts, "send_message", fake_send)

    await alerts.alert_admin("первое", key="k")
    await alerts.alert_admin("второе", key="k")  # тот же день — не шлём
    await alerts.alert_admin("другой ключ", key="k2")

    assert [text for _, text in sent] == ["первое", "другой ключ"]
    assert all(chat_id == "42" for chat_id, _ in sent)


async def test_alert_disabled_without_telegram_id(monkeypatch):
    monkeypatch.setattr(alerts, "ALERT_TELEGRAM_ID", "")
    alerts._last_alert.clear()

    sent: list[str] = []

    async def fake_send(chat_id, text):
        sent.append(text)
        return True

    monkeypatch.setattr(alerts, "send_message", fake_send)

    await alerts.alert_admin("не должно уйти", key="k3")
    assert sent == []


async def test_undelivered_alert_does_not_raise(monkeypatch):
    """Сбой отправки логируется, но не ломает вызвавший поток."""
    monkeypatch.setattr(alerts, "ALERT_TELEGRAM_ID", "42")
    alerts._last_alert.clear()

    async def failing_send(chat_id, text):
        return False

    monkeypatch.setattr(alerts, "send_message", failing_send)

    await alerts.alert_admin("упадёт в лог", key="k4")  # не должно бросить
