"""Заказы: резервирование до обращения к платёжному провайдеру."""

from lib import orders


async def _pending(db):
    cursor = await db.execute(
        "SELECT id, status, payment_id, confirmation_url FROM orders WHERE status='pending'"
    )
    return await cursor.fetchall()


async def test_first_reserve_creates_pending(db):
    order_id, state, payment_id, url = await orders.reserve_order(
        db, "u1", "pack_s", 290, False, "https://homotext.ru/pay"
    )
    assert state == "new"
    assert payment_id is None and url is None
    rows = await _pending(db)
    assert len(rows) == 1
    assert rows[0]["id"] == order_id


async def test_repeat_reserve_reuses_single_row(db):
    first, _, _, _ = await orders.reserve_order(
        db, "u1", "pack_s", 290, False, "https://homotext.ru/pay"
    )
    second, state, _, _ = await orders.reserve_order(
        db, "u1", "pack_s", 290, True, "https://homotext.ru/pay"
    )
    assert first == second  # не создаём второй pending на ту же пару
    assert state == "new"
    assert len(await _pending(db)) == 1


async def test_created_payment_is_reused(db):
    order_id, _, _, _ = await orders.reserve_order(
        db, "u1", "pack_s", 290, False, "https://homotext.ru/pay"
    )
    await orders.mark_order_created(db, order_id, "pay-123", "https://pay.example/1")

    again, state, payment_id, url = await orders.reserve_order(
        db, "u1", "pack_s", 290, False, "https://homotext.ru/pay"
    )
    assert again == order_id
    assert state == "reuse"
    assert payment_id == "pay-123"
    assert url == "https://pay.example/1"


async def test_expired_pending_is_closed_and_replaced(db):
    old_id, _, _, _ = await orders.reserve_order(
        db, "u1", "pack_s", 290, False, "https://homotext.ru/pay"
    )
    await db.execute(
        "UPDATE orders SET expires_at = datetime('now', '-1 hour') WHERE id = ?", (old_id,)
    )
    await db.commit()

    new_id, state, _, _ = await orders.reserve_order(
        db, "u1", "pack_s", 290, False, "https://homotext.ru/pay"
    )
    assert state == "new"
    assert new_id != old_id

    cursor = await db.execute("SELECT status FROM orders WHERE id = ?", (old_id,))
    assert (await cursor.fetchone())["status"] == "expired"
    assert len(await _pending(db)) == 1


async def test_different_packs_get_separate_orders(db):
    first, _, _, _ = await orders.reserve_order(
        db, "u1", "pack_s", 290, False, "https://homotext.ru/pay"
    )
    second, _, _, _ = await orders.reserve_order(
        db, "u1", "pack_l", 990, False, "https://homotext.ru/pay"
    )
    assert first != second
    assert len(await _pending(db)) == 2


async def test_mark_paid_is_idempotent(db):
    order_id, _, _, _ = await orders.reserve_order(
        db, "u1", "pack_s", 290, False, "https://homotext.ru/pay"
    )
    await orders.mark_order_paid(db, order_id, "pay-1")
    await db.commit()

    cursor = await db.execute(
        "SELECT status, paid_at, payment_id FROM orders WHERE id = ?", (order_id,)
    )
    row = await cursor.fetchone()
    assert row["status"] == "paid"
    assert row["paid_at"] is not None
    assert row["payment_id"] == "pay-1"

    # Повторный вызов (повторный webhook) не должен ничего сломать.
    await orders.mark_order_paid(db, order_id, "pay-1")
    await db.commit()
    cursor = await db.execute("SELECT status FROM orders WHERE id = ?", (order_id,))
    assert (await cursor.fetchone())["status"] == "paid"
