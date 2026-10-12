"""Заказы на оплату.

Строка заказа создаётся ДО обращения к ЮKassa и хранит детерминированный
idempotency-key. Поэтому повторный запрос (двойной клик, два таба, ретрай)
переиспользует уже созданный платёж вместо второго списания.
"""

import uuid

import aiosqlite

# Сколько живёт незакрытый заказ, прежде чем считаться брошенным.
ORDER_TTL_MINUTES = 15


async def reserve_order(
    db,
    user_id: str,
    pack_id: str,
    amount_rub: int,
    discounted: bool,
    return_url: str,
) -> tuple[str, str, str | None, str | None]:
    """Зарезервировать заказ.

    Возвращает (order_id, state, payment_id, confirmation_url), где state:
      - "reuse" — платёж уже создан, отдать сохранённую ссылку;
      - "new"   — платежа ещё нет, нужно создать его в ЮKassa.
    """
    cursor = await db.execute(
        """SELECT id, payment_id, confirmation_url,
                  expires_at > datetime('now') AS alive,
                  (payment_id IS NOT NULL AND confirmation_url IS NOT NULL) AS has_url
             FROM orders
            WHERE user_id = ? AND pack_id = ? AND status = 'pending'""",
        (user_id, pack_id),
    )
    row = await cursor.fetchone()

    if row:
        if row["alive"] and row["has_url"]:
            return row["id"], "reuse", row["payment_id"], row["confirmation_url"]

        if row["alive"]:
            # Заказ был прерван между резервированием и созданием платежа —
            # переиспользуем ту же строку.
            await db.execute(
                "UPDATE orders SET amount_rub = ?, discounted = ?, return_url = ? WHERE id = ?",
                (amount_rub, 1 if discounted else 0, return_url, row["id"]),
            )
            await db.commit()
            return row["id"], "new", None, None

        # Брошенный заказ — закрываем и оформляем новый ниже.
        await db.execute("UPDATE orders SET status = 'expired' WHERE id = ?", (row["id"],))
        await db.commit()

    order_id = str(uuid.uuid4())
    try:
        await db.execute(
            """INSERT INTO orders (id, user_id, pack_id, amount_rub, discounted, return_url, expires_at)
               VALUES (?, ?, ?, ?, ?, ?, datetime('now', ?))""",
            (
                order_id,
                user_id,
                pack_id,
                amount_rub,
                1 if discounted else 0,
                return_url,
                f"+{ORDER_TTL_MINUTES} minutes",
            ),
        )
        await db.commit()
    except aiosqlite.IntegrityError:
        # Параллельный запрос успел создать pending-заказ — используем его.
        await db.rollback()
        cursor = await db.execute(
            """SELECT id, payment_id, confirmation_url
                 FROM orders
                WHERE user_id = ? AND pack_id = ? AND status = 'pending'""",
            (user_id, pack_id),
        )
        other = await cursor.fetchone()
        if not other:
            raise
        if other["confirmation_url"]:
            return other["id"], "reuse", other["payment_id"], other["confirmation_url"]
        return other["id"], "new", None, None

    return order_id, "new", None, None


async def mark_order_created(
    db, order_id: str, payment_id: str, confirmation_url: str
) -> None:
    """Записать созданный в ЮKassa платёж в заказ."""
    await db.execute(
        "UPDATE orders SET payment_id = ?, confirmation_url = ? WHERE id = ?",
        (payment_id, confirmation_url, order_id),
    )
    await db.commit()


async def mark_order_paid(db, order_id: str, payment_id: str) -> None:
    """Отметить заказ оплаченным. Без commit — коммитит вызывающий (webhook)."""
    await db.execute(
        """UPDATE orders
              SET status = 'paid', payment_id = ?, paid_at = CURRENT_TIMESTAMP
            WHERE id = ? AND status != 'paid'""",
        (payment_id, order_id),
    )
