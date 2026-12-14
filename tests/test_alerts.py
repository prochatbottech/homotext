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

    await alerts.alert_error("k4", "упадёт в лог")  # не должно бросить


def _reset_errors(monkeypatch):
    monkeypatch.setattr(alerts, "ALERT_TELEGRAM_ID", "42")
    alerts._last_error.clear()
    alerts._suppressed.clear()


async def test_alert_error_throttles_same_kind(monkeypatch):
    """Повторы одного вида ошибки не дублируются, а считаются."""
    _reset_errors(monkeypatch)
    sent: list[str] = []

    async def fake_send(chat_id, text):
        sent.append(text)
        return True

    monkeypatch.setattr(alerts, "send_message", fake_send)

    await alerts.alert_error("pay", "первая")
    await alerts.alert_error("pay", "вторая")
    await alerts.alert_error("pay", "третья")

    assert len(sent) == 1
    assert "первая" in sent[0]
    assert alerts._suppressed["pay"] == 2


async def test_alert_error_reports_suppressed_count(monkeypatch):
    """Когда окно прошло, счётчик подавленных попадает в следующее сообщение."""
    _reset_errors(monkeypatch)
    sent: list[str] = []

    async def fake_send(chat_id, text):
        sent.append(text)
        return True

    monkeypatch.setattr(alerts, "send_message", fake_send)

    await alerts.alert_error("pay", "первая")
    await alerts.alert_error("pay", "вторая")
    await alerts.alert_error("pay", "третья")

    # окно истекло — отправляем снова
    await alerts.alert_error("pay", "четвёртая", cooldown_seconds=0)

    assert len(sent) == 2
    assert "ещё 2" in sent[1]


async def test_alert_error_kinds_are_independent(monkeypatch):
    """Разные виды ошибок не глушат друг друга."""
    _reset_errors(monkeypatch)
    sent: list[str] = []

    async def fake_send(chat_id, text):
        sent.append(text)
        return True

    monkeypatch.setattr(alerts, "send_message", fake_send)

    await alerts.alert_error("payment", "оплата")
    await alerts.alert_error("model-timeout", "нейросеть")

    assert len(sent) == 2


async def test_alert_error_disabled_without_telegram_id(monkeypatch):
    monkeypatch.setattr(alerts, "ALERT_TELEGRAM_ID", "")
    alerts._last_error.clear()
    alerts._suppressed.clear()

    sent: list[str] = []

    async def fake_send(chat_id, text):
        sent.append(text)
        return True

    monkeypatch.setattr(alerts, "send_message", fake_send)

    await alerts.alert_error("pay", "не должно уйти")
    assert sent == []
