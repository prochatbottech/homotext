"""Схема БД: таблицы, миграции и защита от дублей pending-заказов."""

import aiosqlite
import pytest

from lib import database

EXPECTED_TABLES = {
    "users",
    "usage",
    "subscriptions",
    "sessions",
    "verification_codes",
    "affiliate_commissions",
    "processed_payments",
    "orders",
    "previews",
}


@pytest.fixture
def fresh_db(tmp_path, monkeypatch):
    monkeypatch.setattr(database, "DB_PATH", str(tmp_path / "fresh.db"))
    return tmp_path / "fresh.db"


async def test_init_db_creates_all_tables(fresh_db):
    await database.init_db()
    conn = await database.get_db()
    try:
        cursor = await conn.execute("SELECT name FROM sqlite_master WHERE type='table'")
        names = {row["name"] for row in await cursor.fetchall()}
    finally:
        await conn.close()
    assert EXPECTED_TABLES <= names


async def test_init_db_is_idempotent(fresh_db):
    await database.init_db()
    await database.init_db()  # повторный запуск не должен падать


async def test_users_have_migrated_columns(fresh_db):
    await database.init_db()
    conn = await database.get_db()
    try:
        cursor = await conn.execute("PRAGMA table_info(users)")
        columns = {row["name"] for row in await cursor.fetchall()}
    finally:
        await conn.close()
    # lang/tone добавлены миграцией (язык бота и своя инструкция).
    assert {"id", "email", "telegram_id", "yandex_id", "google_id", "is_admin", "lang", "tone"} <= columns


async def test_subscriptions_have_retry_columns(fresh_db):
    await database.init_db()
    conn = await database.get_db()
    try:
        cursor = await conn.execute("PRAGMA table_info(subscriptions)")
        columns = {row["name"] for row in await cursor.fetchall()}
    finally:
        await conn.close()
    assert {"payment_method_id", "retry_count", "tokens_balance"} <= columns


async def test_usage_has_tool_column(fresh_db):
    await database.init_db()
    conn = await database.get_db()
    try:
        cursor = await conn.execute("PRAGMA table_info(usage)")
        columns = {row["name"] for row in await cursor.fetchall()}
    finally:
        await conn.close()
    assert "tool" in columns


async def test_duplicate_pending_order_is_blocked(db):
    insert = (
        "INSERT INTO orders (id, user_id, pack_id, amount_rub, return_url, expires_at) "
        "VALUES (?, 'u1', 'pack_s', 290, 'https://homotext.ru/pay', datetime('now', '+10 minutes'))"
    )
    await db.execute(insert, ("order-a",))
    await db.commit()

    with pytest.raises(aiosqlite.IntegrityError):
        await db.execute(insert, ("order-b",))
    await db.rollback()


async def test_paid_order_does_not_block_new_pending(db):
    insert = (
        "INSERT INTO orders (id, user_id, pack_id, amount_rub, return_url, status, expires_at) "
        "VALUES (?, 'u1', 'pack_s', 290, 'https://homotext.ru/pay', ?, datetime('now', '+10 minutes'))"
    )
    await db.execute(insert, ("order-paid", "paid"))
    await db.commit()

    # Частичный уникальный индекс действует только на status='pending'.
    await db.execute(insert, ("order-new", "pending"))
    await db.commit()
