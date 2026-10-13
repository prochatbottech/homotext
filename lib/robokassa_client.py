"""Robokassa — международные (разовые) платежи.

Отличие от ЮKassa: Robokassa принимает сумму в рублях и не хранит карту,
поэтому здесь нет автоплатежей — только разовая оплата пакетов и доступа на месяц.

Корреляция платежа с нашим заказом идёт через пользовательский параметр
`Shp_order_id`: `InvId` у Robokassa целое (int64), а наши заказы — UUID.
"""

import hashlib
import json
import uuid
from urllib.parse import quote, urlencode

from lib.config import (
    ROBOKASSA_HASH_ALGO,
    ROBOKASSA_IS_TEST,
    ROBOKASSA_MERCHANT_LOGIN,
    ROBOKASSA_PASSWORD1,
    ROBOKASSA_PASSWORD2,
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
    """Чек 54-ФЗ, уже URL-кодированный.

    По документации значение Receipt входит в строку подписи именно в
    URL-кодированном виде, поэтому кодируем здесь, а не при сборке запроса.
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
    raw = json.dumps(receipt, separators=(",", ":"), ensure_ascii=False)
    return quote(raw, safe="")


def create_payment(
    *,
    pack_id: str,
    amount_rub: int,
    order_id: str,
    email: str = "",
    culture: str = "en",
    success_url: str = "",
    fail_url: str = "",
) -> str:
    """Собрать подписанный URL платёжной страницы Robokassa.

    Строка подписи (порядок модификаторов фиксирован документацией):
        MerchantLogin:OutSum:<InvId>:Receipt:SuccessUrl2:SuccessUrl2Method:
        FailUrl2:FailUrl2Method:Пароль#1:Shp_*

    InvId не передаём (Robokassa присвоит сама) — слот остаётся пустым,
    связь с заказом держит Shp_order_id.
    """
    pack = INTERNATIONAL_PACKS.get(pack_id)
    if not pack:
        raise ValueError(f"Неизвестный международный пакет: {pack_id}")

    out_sum = f"{amount_rub:.2f}"
    receipt = build_receipt(pack["name"], amount_rub)

    shp = {"Shp_order_id": order_id}
    parts = [ROBOKASSA_MERCHANT_LOGIN, out_sum, "", receipt]
    # URL-адреса входят в подпись в URL-кодированном виде.
    if success_url:
        parts += [quote(success_url, safe=""), "GET"]
    if fail_url:
        parts += [quote(fail_url, safe=""), "GET"]
    parts.append(password1())
    parts += [f"{key}={shp[key]}" for key in sorted(shp)]
    signature = _hash(":".join(parts))

    params = {
        "MerchantLogin": ROBOKASSA_MERCHANT_LOGIN,
        "OutSum": out_sum,
        "Description": pack["name"][:100],
        "Culture": normalize_culture(culture),
        "Receipt": receipt,
        "Shp_order_id": order_id,
        "SignatureValue": signature,
    }
    if email:
        params["Email"] = email
    if success_url:
        params["SuccessUrl2"] = success_url
        params["SuccessUrl2Method"] = "GET"
    if fail_url:
        params["FailUrl2"] = fail_url
        params["FailUrl2Method"] = "GET"
    if ROBOKASSA_IS_TEST:
        params["IsTest"] = "1"

    # Receipt уже закодирован, поэтому urlencode даёт двойное кодирование —
    # именно так его и ждёт Robokassa (см. пример в документации).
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
