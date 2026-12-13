import base64
import hashlib
import hmac
import json
import secrets
import time
from urllib.parse import quote_plus, unquote, unquote_plus


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), 200_000)
    return f"{salt}${dk.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        salt, hexhash = stored.split("$", 1)
    except ValueError:
        return False
    dk = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), 200_000)
    return hmac.compare_digest(dk.hex(), hexhash)


def new_session_token() -> str:
    return secrets.token_urlsafe(32)


def new_api_key() -> str:
    return "hk_" + secrets.token_urlsafe(32)


def hash_api_key(key: str) -> str:
    return hashlib.sha256(key.encode()).hexdigest()


def verify_telegram_auth(data: dict, bot_token: str, max_age: int = 86400) -> bool:
    """Проверить подпись данных Telegram Login Widget."""
    data = dict(data)
    auth_hash = data.pop("hash", None)
    if not auth_hash:
        return False

    # проверка свежести auth_date (защита от повторного использования)
    try:
        auth_date = int(data.get("auth_date", "0"))
        if abs(time.time() - auth_date) > max_age:
            return False
    except (ValueError, TypeError):
        return False

    secret_key = hashlib.sha256(bot_token.encode()).digest()
    data_check_string = "\n".join(f"{k}={v}" for k, v in sorted(data.items()))
    calc = hmac.new(secret_key, data_check_string.encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(calc, auth_hash)


def verify_telegram_init_data(raw: str, bot_token: str, max_age: int = 86400) -> dict | None:
    """Проверить подпись initData Telegram Mini App (схема WebAppData).

    secret  = HMAC_SHA256(key=bot_token, msg="WebAppData")
    hash    = HMAC_SHA256(key=secret, msg=data_check_string).hex()

    Тонкость: Telegram сам решает, попадают ли в data_check_string значения в
    сыром (percent-encoded) или URL-декодированном виде, а поле `signature`
    появилось позже `hash`. Поэтому перебираем осмысленные комбинации — каждая
    из них всё равно требует секрета (bot_token), подделать проверку нельзя.
    """
    if not raw:
        return None

    # Собираем и сырые, и декодированные значения: parse_qsl сразу декодирует,
    # поэтому разбираем строку вручную.
    raw_items: list[tuple[str, str]] = []
    for chunk in raw.split("&"):
        if "=" not in chunk:
            continue
        key, value = chunk.split("=", 1)
        raw_items.append((key, value))
    decoded = dict((key, unquote(value)) for key, value in raw_items)
    encoded = dict(raw_items)

    auth_hash = decoded.get("hash") or encoded.get("hash")
    if not auth_hash:
        return None

    try:
        auth_date = int(decoded.get("auth_date", "0"))
    except (ValueError, TypeError):
        return None
    if abs(time.time() - auth_date) > max_age:
        return None

    secret_key = hmac.new(b"WebAppData", bot_token.encode(), hashlib.sha256).digest()

    candidates: list[str] = []
    for source in (decoded, encoded):
        without_signature = {k: v for k, v in source.items() if k not in ("hash", "signature")}
        with_signature = {k: v for k, v in source.items() if k != "hash"}
        candidates.append("\n".join(f"{k}={v}" for k, v in sorted(without_signature.items())))
        candidates.append("\n".join(f"{k}={v}" for k, v in sorted(with_signature.items())))

    for candidate in candidates:
        calc = hmac.new(secret_key, candidate.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(calc, auth_hash):
            continue
        try:
            user = json.loads(decoded.get("user", ""))
        except json.JSONDecodeError:
            return None
        if not isinstance(user, dict) or not str(user.get("id", "")).strip():
            return None
        return user
    return None


def _vk_signed_candidates(pairs: list[tuple[str, str]]) -> list[str]:
    """Строки, по которым VK может считать `sign` (разные реализации расходятся).

    VK подписывает ТОЛЬКО параметры с префиксом `vk_`, отсортированные по ключу.
    Расхождения между библиотеками — в кодировании значений
    (`URLSearchParams.toString()` пере-кодирует их как form-urlencoded, PHP-пример
    из доков подставляет декодированные значения как есть).
    """
    vk_only = sorted(((k, unquote_plus(v)) for k, v in pairs if k.startswith("vk_")), key=lambda kv: kv[0])
    if not vk_only:
        return []
    encoded = "&".join(f"{k}={quote_plus(v, safe='*-._')}" for k, v in vk_only)
    decoded = "&".join(f"{k}={v}" for k, v in vk_only)
    raw = "&".join(f"{k}={v}" for k, v in sorted(((k, v) for k, v in pairs if k.startswith("vk_")), key=lambda kv: kv[0]))
    everything = "&".join(f"{k}={v}" for k, v in sorted(pairs, key=lambda kv: kv[0]))
    return list(dict.fromkeys([encoded, decoded, raw, everything]))


def _vk_sign_matches(sign: str, secret: str, candidates: list[str]) -> bool:
    want = sign.strip()
    want_b64 = want.rstrip("=")
    want_hex = want.lower()
    for data in candidates:
        digest = hmac.new(secret.encode(), data.encode(), hashlib.sha256).digest()
        b64 = base64.urlsafe_b64encode(digest).decode().rstrip("=")
        if hmac.compare_digest(want_b64, b64) or hmac.compare_digest(want_hex, digest.hex()):
            return True
    return False


def verify_vk_launch_params(raw_query: str, secret: str, max_age: int = 86400) -> dict | None:
    """Проверить подпись launch-параметров VK Mini App.

    VK передаёт параметры запуска в query-строке (`vk_app_id`, `vk_user_id`,
    `vk_ts`, …) и подпись `sign` = base64url(HMAC_SHA256(secret, data_check_string))
    без паддинга, где `data_check_string` — только параметры `vk_*`
    (кроме `sign`), отсортированные по ключу, в виде `key=value&key2=value2`.
    """
    if not raw_query or not secret:
        return None

    pairs: list[tuple[str, str]] = []
    sign: str | None = None
    for chunk in raw_query.lstrip("?").split("&"):
        if not chunk:
            continue
        if "=" in chunk:
            k, v = chunk.split("=", 1)
        else:
            k, v = chunk, ""
        if k == "sign":
            sign = unquote_plus(v)
            continue
        pairs.append((k, v))

    if not pairs or not sign:
        return None

    candidates = _vk_signed_candidates(pairs)
    if not candidates or not _vk_sign_matches(sign, secret, candidates):
        return None

    pairs = [(k, unquote_plus(v)) for k, v in pairs]
    vk_ts = next((v for k, v in pairs if k == "vk_ts"), None)
    if vk_ts:
        try:
            if abs(time.time() - int(vk_ts)) > max_age:
                return None
        except (ValueError, TypeError):
            return None

    user_id = next((v for k, v in pairs if k == "vk_user_id"), None)
    if not user_id:
        return None
    return {
        "vk_app_id": next((v for k, v in pairs if k == "vk_app_id"), None),
        "vk_user_id": user_id,
    }
