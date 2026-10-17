"""Google-функции пользователя: зеркало Яндекс-логики."""

from lib import users


async def test_register_and_login_by_google(db):
    uid = await users.register_by_google(db, "g-sub-1", "x@gmail.com", "X")
    await db.commit()

    assert await users.find_by_google_id(db, "g-sub-1") == uid
    assert await users.login_by_google(db, "g-sub-1") == uid


async def test_login_by_google_binds_existing_email(db):
    # Существующий аккаунт по email: login_by_google привязывает google_id.
    cursor = await db.execute(
        "INSERT INTO users (id, email, email_verified, referral_code) "
        "VALUES ('u1', 'same@gmail.com', 1, 'ref1234')"
    )
    await db.commit()

    uid = await users.login_by_google(db, "g-sub-2", "same@gmail.com", "Same")
    await db.commit()

    assert uid == "u1"
    row = await db.execute("SELECT google_id, email FROM users WHERE id = 'u1'")
    r = await row.fetchone()
    assert r["google_id"] == "g-sub-2"


async def test_register_by_google_marks_email_verified(db):
    uid = await users.register_by_google(db, "g-sub-3", "v@gmail.com", "V")
    await db.commit()

    cursor = await db.execute("SELECT email_verified FROM users WHERE id = ?", (uid,))
    assert (await cursor.fetchone())["email_verified"] == 1
