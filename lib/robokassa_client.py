"""Robokassa — международные (разовые) платежи.

Отличие от ЮKassa: Robokassa принимает сумму в рублях и не хранит карту,
поэтому здесь нет автоплатежей — только разовая оплата пакетов и доступа на месяц.

Корреляция платежа с нашим заказом идёт через пользовательский параметр
`Shp_order_id`: `InvId` у Robokassa целое (int64), а наши заказы — UUID.
"""

import hashlib
import json
import uuid
from urllib.parse import urlencode

from lib.config import (
    ROBOKASSA_HASH_ALGO,
    ROBOKASSA_IS_TEST,
    ROBOKASSA_MERCHANT_LOGIN,
    ROBOKASSA_PASSWORD1,
    ROBOKASSA_PASSWORD2,
    ROBOKASSA_SEND_RECEIPT,
    ROBOKASSA_SNO,
    ROBOKASSA_TAX,
    ROBOKASSA_TEST_PASSWORD1,
    ROBOKASSA_TEST_PASSWORD2,
    INTERNATIONAL_PACKS,
)

PAYMENT_URL = "https://auth.robokassa.ru/Merchant/Index.aspx"

# Культура платёжной страницы: Robokassa понимает только ru/en,
# поэтому es/pt показываем как en.
SUPPORTED_CULTURES = ("ru", "en")


def _hash(data: str, algo: str | None = None) -> str:
    algo = (algo or ROBOKASSA_HASH_ALGO).lower()
    if algo == "md5":
        return hashlib.md5(data.encode("utf-8")).hexdigest()
    if algo in ("sha1", "hs1"):
        return hashlib.sha1(data.encode("utf-8")).hexdigest()
    if algo in ("sha256", "hs256"):
        return hashlib.sha256(data.encode("utf-8")).hexdigest()
    if algo in ("sha384", "hs384"):
        return hashlib.sha384(data.encode("utf-8")).hexdigest()
    if algo in ("sha512", "hs512"):
        return hashlib.sha512(data.encode("utf-8")).hexdigest()
    if algo == "ripemd160":
        return hashlib.new("ripemd160", data.encode("utf-8")).hexdigest()
    raise ValueError(f"Неподдерживаемый алгоритм подписи Robokassa: {algo}")


def password1() -> str:
    return ROBOKASSA_TEST_PASSWORD1 if ROBOKASSA_IS_TEST else ROBOKASSA_PASSWORD1


def password2() -> str:
    return ROBOKASSA_TEST_PASSWORD2 if ROBOKASSA_IS_TEST else ROBOKASSA_PASSWORD2


def normalize_culture(locale: str) -> str:
    locale = (locale or "").lower()
    return locale if locale in SUPPORTED_CULTURES else "en"


def build_receipt(name: str, amount_rub: int) -> str:
    """Чек 54-ФЗ — минимизированный JSON.

    В подпись Receipt входит СЫРЫМ JSON (проверено на боевом магазине:
    подпись по URL-кодированному значению даёт ошибку 29, если в запросе
    Receipt передан в другом виде). URL-кодирование запроса делает urlencode
    при сборке параметров.
    """
    item = {
        "name": name[:128],
        "quantity": 1,
        "sum": round(amount_rub, 2),
        "payment_method": "full_prepayment",
        "payment_object": "service",
        "tax": ROBOKASSA_TAX,
    }
    receipt: dict = {"items": [item]}
    if ROBOKASSA_SNO:
        receipt["sno"] = ROBOKASSA_SNO
    return json.dumps(receipt, separators=(",", ":"), ensure_ascii=False)


def create_payment(
    *,
    pack_id: str,
    amount_rub: int,
    order_id: str,
    email: str = "",
    culture: str = "en",
) -> str:
    """Собрать подписанный URL платёжной страницы Robokassa.

    Строка подписи — ровно тот вид, что приведён в документации:
        MerchantLogin:OutSum:<InvId>:Receipt:Пароль#1:Shp_*

    InvId не передаём (Robokassa присвоит сама) — слот остаётся пустым,
    связь с заказом держит Shp_order_id. Адреса возврата задаются в кабинете
    (Success URL / Fail URL), а не per-request: их URL-кодирование в подписи
    документация описывает противоречиво, а для Receipt правило однозначное.
    """
    pack = INTERNATIONAL_PACKS.get(pack_id)
    if not pack:
        raise ValueError(f"Неизвестный международный пакет: {pack_id}")

    out_sum = f"{amount_rub:.2f}"
    receipt = build_receipt(pack["name"], amount_rub) if ROBOKASSA_SEND_RECEIPT else ""

    shp = {"Shp_order_id": order_id}
    parts = [ROBOKASSA_MERCHANT_LOGIN, out_sum, ""]
    if receipt:
        parts.append(receipt)
    parts.append(password1())
    parts += [f"{key}={shp[key]}" for key in sorted(shp)]
    signature = _hash(":".join(parts))

    params = {
        "MerchantLogin": ROBOKASSA_MERCHANT_LOGIN,
        "OutSum": out_sum,
        "Description": pack["name"][:100],
        "Culture": normalize_culture(culture),
        "Shp_order_id": order_id,
        "SignatureValue": signature,
    }
    if receipt:
        params["Receipt"] = receipt
    else:
        # НПД: своей кассы нет, чек покупателю оформляется в «Мой налог».
        # Запрещаем Robokassa формировать авто-чек «Свободная продажа».
        # В подписи параметр не участвует.
        params["IsWithoutFreeSale"] = "true"
    if email:
        params["Email"] = email
    if ROBOKASSA_IS_TEST:
        params["IsTest"] = "1"

    return f"{PAYMENT_URL}?{urlencode(params)}"


def verify_result(params: dict) -> bool:
    """Проверить подпись серверного уведомления (ResultURL).

    Формула: OutSum:InvId:Пароль#2[:Shp_*] (Shp_* — по алфавиту).
    """
    out_sum = str(params.get("OutSum", ""))
    inv_id = str(params.get("InvId", ""))
    signature = str(params.get("SignatureValue", ""))
    if not out_sum or not inv_id or not signature:
        return False

    parts = [out_sum, inv_id, password2()]
    shp = sorted(
        (key, str(value))
        for key, value in params.items()
        if key.lower().startswith("shp_")
    )
    parts += [f"{key}={value}" for key, value in shp]

    expected = _hash(":".join(parts))
    return expected.lower() == signature.lower()


def new_inv_id() -> int:
    """Запасной InvId, если понадобится свой номер счёта (не используется по умолчанию)."""
    return uuid.uuid4().int % 9_000_000_000 + 1
