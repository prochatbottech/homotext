import pytest

from lib.users import apply_ref_source


async def _ref_source(db, user_id: str) -> str | None:
    cur = await db.execute("SELECT ref_source FROM users WHERE id = ?", (user_id,))
    row = await cur.fetchone()
    return row["ref_source"] if row else None


@pytest.mark.asyncio
async def test_ref_source_writes_once(db, make_user):
    uid = await make_user("u1")

    assert await apply_ref_source(db, uid, "src_instagram") is True
    assert await _ref_source(db, uid) == "instagram"

    # повторный /start src_other не перезаписывает первый источник
    assert await apply_ref_source(db, uid, "src_other") is False
    assert await _ref_source(db, uid) == "instagram"


@pytest.mark.asyncio
async def test_ref_source_ignores_non_src_and_empty(db, make_user):
    uid = await make_user("u2")

    assert await apply_ref_source(db, uid, "hello") is False
    assert await apply_ref_source(db, uid, "src_") is False
    assert await apply_ref_source(db, uid, "") is False
    assert await apply_ref_source(db, uid, None) is False
    assert await _ref_source(db, uid) is None


@pytest.mark.asyncio
async def test_ref_source_does_not_touch_referrals(db, make_user):
    # реферальный пользователь: referred_by уже заполнен
    uid = await make_user("u3")
    await db.execute("UPDATE users SET referred_by = 'referrer-1' WHERE id = ?", (uid,))
    await db.commit()

    assert await apply_ref_source(db, uid, "src_channel") is True
    cur = await db.execute(
        "SELECT ref_source, referred_by, referral_code FROM users WHERE id = ?", (uid,)
    )
    row = await cur.fetchone()
    assert row["ref_source"] == "channel"
    assert row["referred_by"] == "referrer-1"  # реферал не затёрт
    assert row["referral_code"] == "ref" + "u3"[-4:]

    # пользователь без реферала получает только ref_source
    uid2 = await make_user("u4")
    assert await apply_ref_source(db, uid2, "src_x") is True
    cur = await db.execute("SELECT referred_by FROM users WHERE id = ?", (uid2,))
    row = await cur.fetchone()
    assert row["referred_by"] is None
