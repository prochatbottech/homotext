"""Квоты знаков PRO+: reserve/commit/release + конкурентность."""

import asyncio
import json

import pytest

from lib import quota
from lib import database


async def _grant(db, user_id, *, monthly_limit=1000, addon=0, tier="pro_plus"):
    await quota.ensure_quota_row(
        db, user_id, tier=tier, monthly_limit=monthly_limit, addon_balance=addon
    )
    await db.commit()


async def test_billable_chars_minimum():
    assert quota.billable_chars("") == 300
    assert quota.billable_chars("коротко") == 300
    assert quota.billable_chars("а" * 1500) == 1500


async def test_normalize_collapses_whitespace():
    assert quota.normalize_text("  a\n\n   b   c\t") == "a b c"


async def test_reserve_commit_splits_monthly_then_addon(db, make_user):
    uid = await make_user("q1")
    await _grant(db, uid, monthly_limit=1000, addon=500)

    # 800 — из месячного лимита.
    await quota.reserve(db, uid, "t1", "а" * 800)
    await quota.commit(db, "t1", 900, {"chunks_total": 1, "fallback_chunks": 0,
                                       "models_used": {"deepseek": 1}, "estimated_cost_rub": 0.01})

    row = await quota.get_quota(db, uid)
    assert row["monthly_used"] == 800
    assert row["addon_balance"] == 500
    assert row["reserved_chars"] == 0

    # 400 — частично из месячного (осталось 200), остальное из аддона.
    await quota.reserve(db, uid, "t2", "а" * 400)
    await quota.commit(db, "t2", 450, {"chunks_total": 1, "fallback_chunks": 0,
                                       "models_used": {}, "estimated_cost_rub": None})

    row = await quota.get_quota(db, uid)
    assert row["monthly_used"] == 1000
    assert row["addon_balance"] == 300
    assert row["reserved_chars"] == 0


async def test_release_returns_reserved(db, make_user):
    uid = await make_user("q2")
    await _grant(db, uid, monthly_limit=1000)

    await quota.reserve(db, uid, "t1", "а" * 600)
    assert (await quota.get_quota(db, uid))["reserved_chars"] == 600

    await quota.release(db, "t1", "сбой генерации")
    row = await quota.get_quota(db, uid)
    assert row["reserved_chars"] == 0
    assert row["monthly_used"] == 0

    cur = await db.execute("SELECT status, error_message FROM usage_logs WHERE task_id = ?", ("t1",))
    log = await cur.fetchone()
    assert log["status"] == "released"
    assert log["error_message"] == "сбой генерации"


async def test_reserve_insufficient_raises_deficit(db, make_user):
    uid = await make_user("q3")
    await _grant(db, uid, monthly_limit=300, addon=0)

    with pytest.raises(quota.QuotaExceeded) as exc:
        await quota.reserve(db, uid, "t1", "а" * 500)
    assert exc.value.deficit == 200
    assert (await quota.get_quota(db, uid))["reserved_chars"] == 0


async def test_commit_twice_raises(db, make_user):
    uid = await make_user("q4")
    await _grant(db, uid, monthly_limit=1000)
    await quota.reserve(db, uid, "t1", "а" * 400)
    await quota.commit(db, "t1", 500, {"chunks_total": 1, "fallback_chunks": 0,
                                       "models_used": {}, "estimated_cost_rub": None})
    with pytest.raises(quota.QuotaError):
        await quota.commit(db, "t1", 500, {"chunks_total": 1, "fallback_chunks": 0,
                                           "models_used": {}, "estimated_cost_rub": None})


async def test_concurrent_reserve_no_overspend(db, make_user):
    """Параллельные reserve не должны увести доступные знаки в минус."""
    uid = await make_user("q5")
    await _grant(db, uid, monthly_limit=1000, addon=0)

    # 20 задач по 400 знаков на общий лимит 1000 => ровно 2 должны пройти.
    async def one(i):
        conn = await database.get_db()
        try:
            await quota.reserve(conn, uid, f"task-{i}", "а" * 400)
            return True
        except quota.QuotaExceeded:
            return False
        finally:
            await conn.close()

    results = await asyncio.gather(*(one(i) for i in range(20)))
    assert sum(results) == 2

    row = await quota.get_quota(db, uid)
    assert row["reserved_chars"] == 800
    assert row["monthly_used"] == 0
    assert row["addon_balance"] == 0


async def test_models_used_persisted_as_json(db, make_user):
    uid = await make_user("q6")
    await _grant(db, uid, monthly_limit=1000)
    await quota.reserve(db, uid, "t1", "а" * 500)
    await quota.commit(db, "t1", 600, {
        "chunks_total": 2,
        "fallback_chunks": 1,
        "models_used": {"deepseek": {"in": 100, "out": 50},
                        "claude": {"in": 200, "out": 80, "cached": 150},
                        "qwen": {"in": 40, "out": 20}},
        "estimated_cost_rub": 0.1234,
    })

    cur = await db.execute("SELECT models_used, estimated_cost_rub FROM usage_logs WHERE task_id = ?", ("t1",))
    log = await cur.fetchone()
    assert json.loads(log["models_used"])["claude"]["cached"] == 150
    assert round(log["estimated_cost_rub"], 4) == 0.1234
