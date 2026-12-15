import os
import uuid
from datetime import datetime, timedelta
from dotenv import load_dotenv
from yookassa import Configuration, Payment
from yookassa.domain.notification import WebhookNotification
from lib.config import (
    ALL_PACKS,
    SUBSCRIPTION_PACKS,
    AFFILIATE_L1_RATE,
    AFFILIATE_L2_RATE,
    AFFILIATE_BUYER_DISCOUNT,
    BOT_TOKEN,
)
from lib.database import get_db
from lib.orders import mark_order_paid
from lib.telegram_send import send_message

load_dotenv()

SHOP_ID = os.getenv("YOOKASSA_SHOP_ID", "")
SECRET_KEY = os.getenv("YOOKASSA_SECRET_KEY", "")

# Фискализация (54-ФЗ): магазин может требовать чек в каждом платеже.
# НПД/самозанятый → «НДС не облагается» (vat_code=1). Настраивается через env,
# если у магазина другой налоговый режим.
RECEIPT_VAT_CODE = int(os.getenv("YOOKASSA_VAT_CODE", "1"))
# Почта для чека, если у пользователя не привязан email (VK/Telegram-аккаунты).
RECEIPT_EMAIL_FALLBACK = os.getenv("YOOKASSA_RECEIPT_EMAIL", "svjatoslav0312@gmail.com")


def _build_receipt(pack: dict, price: float, email: str | None) -> dict:
    """Чек для ЮKassa (54-ФЗ): один item — купленный пакет услуг."""
    customer_email = (email or "").strip() or RECEIPT_EMAIL_FALLBACK
    return {
        "customer": {"email": customer_email},
        "items": [
            {
                "description": f"HomoText — {pack['name']} ({pack['tokens']:,} токенов)",
                "quantity": "1.00",
                "amount": {"value": f"{price:.2f}", "currency": "RUB"},
                "vat_code": RECEIPT_VAT_CODE,
                "payment_subject": "service",
                "payment_mode": "full_prepayment",
            }
        ],
    }

if SHOP_ID and SECRET_KEY:
    Configuration.account_id = SHOP_ID
    Configuration.secret_key = SECRET_KEY


# Максимум подряд идущих неудачных автоплатежей, прежде чем подписка истечёт.
RECURRING_MAX_RETRIES = 3

# Рекуррентные платежи (сохранение карты + автопродление). ЮKassa включает их
# магазину отдельно (через менеджера): без этого права запрос с
# save_payment_method падает 403 «This store can't make recurring payments».
# По умолчанию ВЫКЛЮЧЕНО: продукт продаёт разовый доступ на 30 дней без
# автопродления. Флаг 1 — только если магазину разрешён рекуррент и это нужно.
RECURRING_ENABLED = os.getenv("YOOKASSA_RECURRING_ENABLED", "0") == "1"


async def notify_user(user_id: str, text: str) -> None:
    """Отправить пользователю уведомление в Telegram (best-effort)."""
    if not BOT_TOKEN:
        return
    db = await get_db()
    try:
        cursor = await db.execute("SELECT telegram_id FROM users WHERE id = ?", (user_id,))
        row = await cursor.fetchone()
    finally:
        await db.close()
    if not row or not row["telegram_id"]:
        return
    # Через общий транспорт: прямой api.telegram.org с сервера недоступен.
    await send_message(row["telegram_id"], text)


def create_payment(
    user_id: str,
    return_url: str,
    pack_id: str,
    discounted: bool = False,
    payment_method_id: str | None = None,
    order_id: str | None = None,
    email: str | None = None,
) -> dict:
    """Создать платёж. Для подписки — сохраняем карту для автоплатежей.

    Если передан order_id, idempotency-key детерминирован (`order-<id>`):
    повторный вызов вернёт тот же платёж ЮKassa вместо второго списания.
    """
    pack = ALL_PACKS[pack_id]
    price = pack["price"]
    if discounted:
        price = round(price * (1 - AFFILIATE_BUYER_DISCOUNT))

    is_sub = pack_id in SUBSCRIPTION_PACKS

    payload: dict = {
        "amount": {"value": str(price), "currency": "RUB"},
        "capture": True,
        "description": f"HomoText — {pack['name']} ({pack['tokens']:,} токенов)",
        "receipt": _build_receipt(pack, price, email),
        "metadata": {
            "user_id": user_id,
            "pack_id": pack_id,
            "tokens": str(pack["tokens"]),
            "order_id": order_id or "",
        },
    }

    # Для подписки: сохраняем карту для автоплатежей — только если магазину
    # разрешён рекуррент (иначе ЮKassa отвечает 403 и покупка Pro не проходит).
    if is_sub and not payment_method_id and RECURRING_ENABLED:
        payload["save_payment_method"] = True

    if payment_method_id:
        payload["payment_method_id"] = payment_method_id
    else:
        payload["confirmation"] = {"type": "redirect", "return_url": return_url}

    idempotency_key = f"order-{order_id}" if order_id else str(uuid.uuid4())
    payment = Payment.create(payload, idempotency_key=idempotency_key)

    result = {"payment_id": payment.id, "payment_url": None}
    if hasattr(payment, "confirmation") and payment.confirmation:
        result["payment_url"] = payment.confirmation.confirmation_url
    return result


async def handle_webhook(body: dict) -> bool:
    """Обработать webhook ЮKassa."""
    notification = WebhookNotification(body)

    if notification.event != "payment.succeeded":
        return False

    payment = notification.object
    user_id = payment.metadata.get("user_id", "")
    tokens = int(payment.metadata.get("tokens", "0"))
    pack_id = payment.metadata.get("pack_id", "")

    if not user_id or not tokens:
        return False

    # Рекуррентные платежи обрабатывает recurring.py (начисляет токены сразу
    # после списания) — здесь пропускаем, чтобы не задвоить начисление.
    if payment.metadata.get("recurring") == "true":
        return True

    db = await get_db()
    try:
        # Идемпотентность: ЮKassa может доставить webhook повторно.
        cursor = await db.execute(
            "SELECT 1 FROM processed_payments WHERE payment_id = ?",
            (payment.id,),
        )
        if await cursor.fetchone():
            return True
        await db.execute(
            "INSERT INTO processed_payments (payment_id) VALUES (?)",
            (payment.id,),
        )

        is_sub = pack_id in SUBSCRIPTION_PACKS
        amount_rub = int(float(payment.amount.value))

        # Сохраняем payment_method_id для автоплатежей — только если карта
        # реально сохранена (saved). Без save_payment_method ЮKassa тоже отдаёт
        # id способа оплаты, но автоплатёж по нему не сработает.
        pm_id = None
        if hasattr(payment, "payment_method") and payment.payment_method:
            pm = payment.payment_method
            if getattr(pm, "saved", False):
                pm_id = getattr(pm, "id", None)

        if is_sub:
            # Подписка: начисляем токены + сохраняем payment_method_id
            if pm_id:
                await db.execute(
                    """INSERT INTO subscriptions (user_id, status, tokens_balance, subscribed_at, expires_at, payment_method_id)
                       VALUES (?, 'pro', ?, CURRENT_TIMESTAMP, datetime('now', '+30 days'), ?)
                       ON CONFLICT(user_id) DO UPDATE SET
                       status = 'pro',
                       tokens_balance = tokens_balance + ?,
                       subscribed_at = CURRENT_TIMESTAMP,
                       expires_at = datetime('now', '+30 days'),
                       payment_method_id = ?""",
                    (user_id, tokens, pm_id, tokens, pm_id),
                )
            else:
                await db.execute(
                    """INSERT INTO subscriptions (user_id, status, tokens_balance, subscribed_at, expires_at)
                       VALUES (?, 'pro', ?, CURRENT_TIMESTAMP, datetime('now', '+30 days'))
                       ON CONFLICT(user_id) DO UPDATE SET
                       status = 'pro',
                       tokens_balance = tokens_balance + ?,
                       subscribed_at = CURRENT_TIMESTAMP,
                       expires_at = datetime('now', '+30 days')""",
                    (user_id, tokens, tokens),
                )
        else:
            # Доппакет — просто начисляем токены. Статус/срок подписки не
            # трогаем: иначе статус 'pro' без expires_at (подписка не активна).
            await db.execute(
                """INSERT INTO subscriptions (user_id, tokens_balance, subscribed_at)
                   VALUES (?, ?, CURRENT_TIMESTAMP)
                   ON CONFLICT(user_id) DO UPDATE SET
                   tokens_balance = tokens_balance + ?,
                   subscribed_at = CURRENT_TIMESTAMP""",
                (user_id, tokens, tokens),
            )

        # Партнёрская комиссия (2 уровня)
        cursor = await db.execute("SELECT referred_by FROM users WHERE id = ?", (user_id,))
        buyer = await cursor.fetchone()
        level1 = buyer["referred_by"] if buyer else None

        if level1 and level1 != user_id:
            await db.execute(
                """INSERT INTO affiliate_commissions (parent_user_id, buyer_user_id, level, pack_id, amount_rub)
                   VALUES (?, ?, 1, ?, ?)""",
                (level1, user_id, pack_id, round(amount_rub * AFFILIATE_L1_RATE)),
            )
            cursor = await db.execute("SELECT referred_by FROM users WHERE id = ?", (level1,))
            l1 = await cursor.fetchone()
            level2 = l1["referred_by"] if l1 else None
            if level2 and level2 != user_id:
                await db.execute(
                    """INSERT INTO affiliate_commissions (parent_user_id, buyer_user_id, level, pack_id, amount_rub)
                       VALUES (?, ?, 2, ?, ?)""",
                    (level2, user_id, pack_id, round(amount_rub * AFFILIATE_L2_RATE)),
                )

        # Заказ сайта/бота: отметить оплаченным. Это учёт, а не начисление —
        # от повторного начисления токенов защищает processed_payments выше.
        order_id = payment.metadata.get("order_id", "")
        if order_id:
            await mark_order_paid(db, order_id, payment.id)

        await db.commit()
        return True
    finally:
        await db.close()


async def charge_recurring_subscriptions() -> list[dict]:
    """Списать автоплатежи по подпискам, у которых expires_at наступил."""
    if not RECURRING_ENABLED:
        # Автоплатежи выключены (магазину не разрешён рекуррент): не дёргаем
        # сохранённые payment_method_id — они от старой кассы и упадут.
        return []
    db = await get_db()
    results = []
    try:
        cursor = await db.execute(
            """SELECT user_id, payment_method_id, tokens_balance, retry_count, expires_at
               FROM subscriptions
               WHERE status = 'pro'
                 AND payment_method_id IS NOT NULL
                 AND expires_at IS NOT NULL
                 AND expires_at <= datetime('now')"""
        )
        rows = await cursor.fetchall()

        for row in rows:
            user_id = row["user_id"]
            pm_id = row["payment_method_id"]
            pack = SUBSCRIPTION_PACKS["pro"]

            cursor = await db.execute("SELECT email FROM users WHERE id = ?", (user_id,))
            urow = await cursor.fetchone()
            user_email = urow["email"] if urow else None

            try:
                payment = Payment.create(
                    {
                        "amount": {"value": str(pack["price"]), "currency": "RUB"},
                        "capture": True,
                        "payment_method_id": pm_id,
                        "description": f"HomoText — подписка (автоплатёж, user {user_id})",
                        "receipt": _build_receipt(pack, pack["price"], user_email),
                        "metadata": {
                            "user_id": user_id,
                            "pack_id": "pro",
                            "tokens": str(pack["tokens"]),
                            "recurring": "true",
                        },
                    },
                    # Детерминированный ключ на период: ретрай после сбоя
                    # переиспользует платёж, а не списывает деньги дважды.
                    # ЮKassa: Idempotence-Key ≤ 64 символов — «rec-» (не
                    # «recurring-»), иначе 400 «Idempotence key is too long».
                    idempotency_key=f"rec-{user_id}-{row['expires_at']}",
                )

                # Начисляем токены и продлеваем подписку
                await db.execute(
                    """UPDATE subscriptions
                       SET tokens_balance = tokens_balance + ?,
                           expires_at = datetime('now', '+30 days'),
                           subscribed_at = CURRENT_TIMESTAMP,
                           retry_count = 0
                       WHERE user_id = ?""",
                    (pack["tokens"], user_id),
                )
                await notify_user(
                    user_id,
                    f"✅ HomoText: подписка продлена. Списано {pack['price']} ₽, "
                    f"начислено {pack['tokens']:,} токенов. Следующее списание — через 30 дней.",
                )
                results.append({"user_id": user_id, "status": "charged", "payment_id": payment.id})

            except Exception as e:
                # Ретраи: подписка истекает только после RECURRING_MAX_RETRIES неудач подряд
                retry = (row["retry_count"] or 0) + 1
                if retry >= RECURRING_MAX_RETRIES:
                    await db.execute(
                        "UPDATE subscriptions SET status = 'expired', retry_count = 0 WHERE user_id = ?",
                        (user_id,),
                    )
                    await notify_user(
                        user_id,
                        "❌ HomoText: автоплатёж не прошёл 3 раза — подписка истекла. "
                        "Оформите её заново на https://homotext.ru",
                    )
                else:
                    await db.execute(
                        "UPDATE subscriptions SET retry_count = ? WHERE user_id = ?",
                        (retry, user_id),
                    )
                    await notify_user(
                        user_id,
                        f"⚠️ HomoText: автоплатёж не прошёл (попытка {retry} из "
                        f"{RECURRING_MAX_RETRIES}). Проверьте карту — повторная попытка завтра.",
                    )
                results.append({"user_id": user_id, "status": "failed", "error": str(e)})

        await db.commit()
        return results
    finally:
        await db.close()
