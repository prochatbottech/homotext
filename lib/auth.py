import hashlib
import hmac
import json
import secrets
import time
from urllib.parse import parse_qsl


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
    data_check_string = "\\n".join("k=v") по всем полям, отсортированным по k,
    КРОМЕ hash и signature. Возвращает user dict из поля user (JSON) или None.
    """
    if not raw:
        return None
    try:
        pairs = dict(parse_qsl(raw, keep_blank_values=True))
    except ValueError:
        return None

    auth_hash = pairs.pop("hash", None)
    pairs.pop("signature", None)  # Ed25519-подпись: в HMAC-проверке не участвует
    if not auth_hash:
        return None

    try:
        auth_date = int(pairs.get("auth_date", "0"))
    except (ValueError, TypeError):
        return None
    if abs(time.time() - auth_date) > max_age:
        return None

    secret_key = hmac.new(b"WebAppData", bot_token.encode(), hashlib.sha256).digest()
    data_check_string = "\n".join(f"{k}={v}" for k, v in sorted(pairs.items()))
    calc = hmac.new(secret_key, data_check_string.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(calc, auth_hash):
        return None

    try:
        user = json.loads(pairs.get("user", ""))
    except json.JSONDecodeError:
        return None
    if not isinstance(user, dict) or not str(user.get("id", "")).strip():
        return None
    return user
