"""Сервисный слой: учёт бесплатных попыток, лимиты длины и списание токенов.

Модель не вызывается — `lib.core.humanize` подменяется заглушкой, поэтому
тесты быстрые и не ходят в сеть.
"""

import pytest

from lib import core
from lib.config import FREE_LIMIT, FREE_TEXT_LIMIT, PAID_TEXT_LIMIT


@pytest.fixture
def patch_humanize(monkeypatch):
    """Заглушка модели: возвращает заданный ответ и число токенов."""

    def _patch(tokens_used: int = 100, text: str = "живой текст"):
        async def _fake(text_in, passes=2, style="student", extra=None, discipline=None):
            return {"humanized": text, "tokens_used": tokens_used, "style": "Студенческий"}

        monkeypatch.setattr(core, "humanize", _fake)
        monkeypatch.setattr(core, "count_changes", lambda original, humanized: 3)

    return _patch


async def test_free_attempt_counts_down(db, make_user, patch_humanize):
    patch_humanize()
    uid = await make_user(balance=0)

    result = await core.humanize_for_user(db, uid, "короткий текст", "student")
    await db.commit()

    assert result["free_remaining"] == FREE_LIMIT - 1
    assert result["tokens_balance"] is None
    assert await core.get_usage(db, uid) == 1


async def test_last_free_attempt_reaches_zero(db, make_user, add_usage, patch_humanize):
    patch_humanize()
    uid = await make_user(balance=0)
    await add_usage(uid, FREE_LIMIT - 1)

    result = await core.humanize_for_user(db, uid, "текст", "student")
    assert result["free_remaining"] == 0


async def test_limit_exceeded_without_tokens(db, make_user, add_usage, patch_humanize):
    patch_humanize()
    uid = await make_user(balance=0)
    await add_usage(uid, FREE_LIMIT)

    with pytest.raises(core.LimitExceeded):
        await core.humanize_for_user(db, uid, "текст", "student")


async def test_free_attempt_rejects_long_text(db, make_user, patch_humanize):
    patch_humanize()
    uid = await make_user(balance=0)

    with pytest.raises(core.TextTooLong) as exc:
        await core.humanize_for_user(db, uid, "а" * (FREE_TEXT_LIMIT + 1), "student")
    assert exc.value.free is True
    assert exc.value.limit == FREE_TEXT_LIMIT
    # Неудачная попытка не должна тратить бесплатную.
    assert await core.get_usage(db, uid) == 0


async def test_paid_attempt_deducts_tokens(db, make_user, add_usage, patch_humanize):
    patch_humanize(tokens_used=100)
    uid = await make_user(balance=1000, sub_active=True)
    await add_usage(uid, FREE_LIMIT)

    result = await core.humanize_for_user(db, uid, "текст", "student")
    await db.commit()

    assert result["tokens_balance"] == 900
    assert result["free_remaining"] is None
    assert await core.get_balance(db, uid) == 900


async def test_paid_attempt_rejects_too_long_text(db, make_user, add_usage, patch_humanize):
    patch_humanize()
    uid = await make_user(balance=1000, sub_active=True)
    await add_usage(uid, FREE_LIMIT)

    with pytest.raises(core.TextTooLong) as exc:
        await core.humanize_for_user(db, uid, "а" * (PAID_TEXT_LIMIT + 1), "student")
    assert exc.value.free is False
    assert exc.value.limit == PAID_TEXT_LIMIT


async def test_balance_never_goes_negative(db, make_user, add_usage, patch_humanize):
    patch_humanize(tokens_used=500)
    uid = await make_user(balance=200, sub_active=True)
    await add_usage(uid, FREE_LIMIT)

    result = await core.humanize_for_user(db, uid, "текст", "student")
    assert result["tokens_balance"] == 0


async def test_tone_is_passed_to_model(db, make_user, monkeypatch):
    seen = {}

    async def _fake(text_in, passes=2, style="student", extra=None, discipline=None):
        seen["extra"] = extra
        return {"humanized": "ок", "tokens_used": 10, "style": "x"}

    monkeypatch.setattr(core, "humanize", _fake)
    monkeypatch.setattr(core, "count_changes", lambda o, h: 1)
    uid = await make_user(balance=0)

    await core.humanize_for_user(db, uid, "текст", "student", extra="сделай суше")
    assert seen["extra"] == "сделай суше"

# ── Дневной потолок бесплатного тира ──────────────────────────────────────


async def test_free_budget_pauses_free_tier(db, make_user, patch_humanize, monkeypatch):
    monkeypatch.setattr(core, "DAILY_FREE_TOKEN_BUDGET", 100)
    patch_humanize(tokens_used=100)
    uid = await make_user(balance=0)
    await db.execute(
        "INSERT INTO usage (user_id, input_length, tokens_used, kind) VALUES (?, ?, ?, ?)",
        (uid, 10, 100, "free"),
    )
    await db.commit()

    with pytest.raises(core.FreeTierPaused):
        await core.humanize_for_user(db, uid, "текст", "student")


async def test_paid_tier_ignores_free_budget(db, make_user, add_usage, patch_humanize, monkeypatch):
    monkeypatch.setattr(core, "DAILY_FREE_TOKEN_BUDGET", 100)
    patch_humanize(tokens_used=50)
    uid = await make_user(balance=1000, sub_active=True)
    await add_usage(uid, FREE_LIMIT)
    await db.execute(
        "INSERT INTO usage (user_id, input_length, tokens_used, kind) VALUES (?, ?, ?, ?)",
        (uid, 10, 9999, "free"),
    )
    await db.commit()

    result = await core.humanize_for_user(db, uid, "текст", "student")
    assert result["tokens_balance"] == 950  # платный тир не упирается в потолок


async def test_free_tokens_today_counts_only_free(db, make_user):
    uid = await make_user(balance=0)
    for kind, tokens in (("free", 100), ("free", 50), ("paid", 999), (None, 777)):
        await db.execute(
            "INSERT INTO usage (user_id, input_length, tokens_used, kind) VALUES (?, ?, ?, ?)",
            (uid, 10, tokens, kind),
        )
    await db.commit()
    assert await core.free_tokens_today(db) == 150


async def test_free_attempt_is_recorded_as_free(db, make_user, patch_humanize):
    patch_humanize()
    uid = await make_user(balance=0)

    await core.humanize_for_user(db, uid, "текст", "student")
    await db.commit()

    cursor = await db.execute("SELECT kind FROM usage WHERE user_id = ?", (uid,))
    assert (await cursor.fetchone())["kind"] == "free"


async def test_paid_attempt_is_recorded_as_paid(db, make_user, add_usage, patch_humanize):
    patch_humanize()
    uid = await make_user(balance=1000, sub_active=True)
    await add_usage(uid, FREE_LIMIT)

    await core.humanize_for_user(db, uid, "текст", "student")
    await db.commit()

    cursor = await db.execute(
        "SELECT kind FROM usage WHERE user_id = ? ORDER BY id DESC LIMIT 1", (uid,)
    )
    assert (await cursor.fetchone())["kind"] == "paid"


# ── Бесплатные попытки требуют привязки Telegram/Яндекс ──────────────────


async def test_free_requires_social_login(db, make_user, patch_humanize):
    patch_humanize()
    uid = await make_user(balance=0, social=False)

    with pytest.raises(core.SocialLoginRequired):
        await core.humanize_for_user(db, uid, "текст", "student")


async def test_social_linked_gets_free_attempt(db, make_user, patch_humanize):
    patch_humanize()
    uid = await make_user(balance=0, social=True)

    result = await core.humanize_for_user(db, uid, "текст", "student")
    assert result["free_remaining"] == FREE_LIMIT - 1


async def test_yandex_link_also_unlocks_free(db, make_user, patch_humanize):
    patch_humanize()
    uid = await make_user(balance=0, social=False)
    await db.execute("UPDATE users SET yandex_id = 'ya-1' WHERE id = ?", (uid,))
    await db.commit()

    result = await core.humanize_for_user(db, uid, "текст", "student")
    assert result["free_remaining"] == FREE_LIMIT - 1


async def test_google_link_also_unlocks_free(db, make_user, patch_humanize):
    patch_humanize()
    uid = await make_user(balance=0, social=False)
    await db.execute("UPDATE users SET google_id = 'g-1' WHERE id = ?", (uid,))
    await db.commit()

    result = await core.humanize_for_user(db, uid, "текст", "student")
    assert result["free_remaining"] == FREE_LIMIT - 1


async def test_unlinked_with_balance_spends_tokens(db, make_user, patch_humanize):
    """Аккаунт без соцвхода, но с токенами — платит токенами, не блокируется."""
    patch_humanize(tokens_used=100)
    uid = await make_user(balance=1000, social=False, sub_active=True)

    result = await core.humanize_for_user(db, uid, "текст", "student")
    assert result["tokens_balance"] == 900


async def test_budget_alert_fires_on_pause(db, make_user, patch_humanize, monkeypatch):
    monkeypatch.setattr(core, "DAILY_FREE_TOKEN_BUDGET", 10)
    patch_humanize()
    calls: list[str] = []

    async def fake_alert(text: str, key: str = "default") -> None:
        calls.append(key)

    monkeypatch.setattr(core, "alert_admin", fake_alert)

    uid = await make_user(balance=0)
    await db.execute(
        "INSERT INTO usage (user_id, input_length, tokens_used, kind) VALUES (?, ?, ?, ?)",
        (uid, 10, 999, "free"),
    )
    await db.commit()

    with pytest.raises(core.FreeTierPaused):
        await core.humanize_for_user(db, uid, "текст", "student")
    assert calls == ["free-budget"]


# ── Текстовая студия: инструменты помимо очеловечивания ─────────────────


@pytest.fixture
def patch_run_tool(monkeypatch):
    """Заглушка run_tool: возвращает текст + токены + опционально структурные поля."""

    def _patch(**resp):
        async def _fake(tool, text, extra=None, topic=None):
            out = {
                "text": resp.get("text", "результат"),
                "tokens_used": resp.get("tokens_used", 100),
            }
            for key in ("changes", "score", "reasons", "issues"):
                if key in resp:
                    out[key] = resp[key]
            return out

        monkeypatch.setattr(core, "run_tool", _fake)

    return _patch


async def test_tool_without_balance_raises(db, make_user, patch_run_tool):
    patch_run_tool()
    uid = await make_user(balance=0, sub_active=True)

    with pytest.raises(core.LimitExceeded):
        await core.run_tool_for_user(db, uid, "paraphrase", "текст для перефразировки")


async def test_tool_requires_active_subscription(db, make_user, patch_run_tool):
    """Баланс есть, но оплаченный период не идёт — платные инструменты закрыты."""
    patch_run_tool()
    uid = await make_user(balance=1000)

    with pytest.raises(core.SubscriptionRequired):
        await core.run_tool_for_user(db, uid, "expand", "текст для расширения")


async def test_tool_with_balance_is_paid(db, make_user, patch_run_tool):
    patch_run_tool(tokens_used=100, score=42, reasons=["a", "b", "c"])
    uid = await make_user(balance=1000, sub_active=True)

    result = await core.run_tool_for_user(db, uid, "detect", "короткий текст")
    await db.commit()

    assert result["tool"] == "detect"
    assert result["score"] == 42
    assert result["reasons"] == ["a", "b", "c"]
    assert result["tokens_balance"] == 900
    assert result["free_remaining"] is None


async def test_generate_truncates_output(db, make_user, patch_run_tool, monkeypatch):
    monkeypatch.setattr(core, "GENERATE_MAX_CHARS", 100)
    patch_run_tool(text="а" * 500, tokens_used=50)
    uid = await make_user(balance=1000, sub_active=True)

    result = await core.run_tool_for_user(db, uid, "generate", "тема", topic="напиши про космос")

    assert len(result["humanized"]) <= 100
    assert result["tool"] == "generate"


async def test_tool_records_usage_with_tool(db, make_user, patch_run_tool):
    patch_run_tool()
    uid = await make_user(balance=1000, sub_active=True)

    await core.run_tool_for_user(db, uid, "summarize", "достаточно длинный текст для суммаризации")
    await db.commit()

    cursor = await db.execute("SELECT tool, kind FROM usage WHERE user_id = ?", (uid,))
    row = await cursor.fetchone()
    assert row["tool"] == "summarize"
    assert row["kind"] == "paid"


async def test_paraphrase_returns_changes(db, make_user, patch_run_tool):
    patch_run_tool(
        changes=[{"from": "круто", "to": "отлично", "alternatives": ["превосходно"]}]
    )
    uid = await make_user(balance=1000, sub_active=True)

    result = await core.run_tool_for_user(db, uid, "paraphrase", "крутой текст")

    assert result["changes"] == [
        {"from": "круто", "to": "отлично", "alternatives": ["превосходно"]}
    ]


async def test_unknown_tool_falls_back_to_humanize(db, make_user, patch_humanize):
    patch_humanize()
    uid = await make_user(balance=0)

    result = await core.run_tool_for_user(db, uid, "nonsense", "текст", style="student")

    assert result["tool"] == "humanize"

# ── Токены пакетов тратятся только при активной подписке Pro ─────────────


async def test_paid_attempt_requires_active_subscription(db, make_user, add_usage, patch_humanize):
    """Баланс есть, но Pro не активна — токены заморожены (SubscriptionRequired)."""
    patch_humanize()
    uid = await make_user(balance=1000, sub_active=False)
    await add_usage(uid, FREE_LIMIT)

    with pytest.raises(core.SubscriptionRequired):
        await core.humanize_for_user(db, uid, "текст", "student")


async def test_token_pack_credit_does_not_mark_pro(db, make_user):
    """Начисление токен-пакета не должно ставить status=pro без срока."""
    uid = await make_user(balance=0)
    await core.credit_tokens(db, uid, 50000, is_subscription=False)
    await db.commit()

    cursor = await db.execute("SELECT status, expires_at, tokens_balance FROM subscriptions WHERE user_id = ?", (uid,))
    row = await cursor.fetchone()
    assert row["tokens_balance"] == 50000
    assert row["status"] != "pro"
    assert row["expires_at"] is None


async def test_legacy_pro_without_expiry_spends_tokens(db, make_user, add_usage, patch_humanize):
    """Покупатель токен-пакета со старым status='pro' без срока тратит остаток без Pro."""
    patch_humanize(tokens_used=100)
    uid = await make_user("legacy-1", status="pro", balance=1000, sub_active=False)
    await add_usage(uid, FREE_LIMIT)

    result = await core.humanize_for_user(db, uid, "текст", "student")

    assert result["free_remaining"] is None
    assert result["tokens_balance"] == 900


async def test_legacy_pro_without_expiry_uses_paid_tools(db, make_user, patch_run_tool):
    patch_run_tool(tokens_used=100)
    uid = await make_user("legacy-2", status="pro", balance=1000, sub_active=False)

    result = await core.run_tool_for_user(db, uid, "paraphrase", "текст для перефразировки")

    assert result["tokens_balance"] == 900


async def test_pro_without_expiry_and_empty_balance_is_locked(db, make_user, patch_run_tool):
    """Без остатка наследие не открывает платные инструменты."""
    patch_run_tool()
    uid = await make_user("legacy-3", status="pro", balance=0, sub_active=False)

    with pytest.raises(core.SubscriptionRequired):
        await core.run_tool_for_user(db, uid, "paraphrase", "текст для перефразировки")
