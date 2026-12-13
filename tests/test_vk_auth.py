import base64
import hashlib
import hmac
import time

from lib.auth import verify_vk_launch_params

SECRET = "vk-test-secret"


def _sign_vk(params: dict, secret: str) -> str:
    """Подпись как у VK: только vk_*, сортировка по ключу, HMAC-SHA256 → base64url без паддинга."""
    vk_only = sorted((k, v) for k, v in params.items() if k.startswith("vk_"))
    data = "&".join(f"{k}={v}" for k, v in vk_only)
    digest = hmac.new(secret.encode(), data.encode(), hashlib.sha256).digest()
    return base64.urlsafe_b64encode(digest).decode().rstrip("=")


def _query(params: dict, secret: str, extra: str = "") -> str:
    all_p = dict(params)
    all_p["sign"] = _sign_vk(params, secret)
    q = "&".join(f"{k}={v}" for k, v in all_p.items())
    if extra:
        q += "&" + extra
    return "?" + q


BASE = {
    "vk_app_id": "100500",
    "vk_user_id": "123456",
    "vk_platform": "desktop_web",
    "vk_language": "ru",
}


def _fresh(**kw) -> dict:
    return {**BASE, "vk_ts": str(int(time.time())), **kw}


def test_vk_sign_valid_base64url():
    res = verify_vk_launch_params(_query(_fresh(), SECRET), SECRET)
    assert res == {"vk_app_id": "100500", "vk_user_id": "123456"}


def test_vk_sign_ignores_non_vk_params():
    """VK подписывает только vk_*; лишние query-параметры подпись не ломают."""
    q = _query(_fresh(), SECRET, extra="odr=1&_r=abc")
    assert verify_vk_launch_params(q, SECRET) == {"vk_app_id": "100500", "vk_user_id": "123456"}


def test_vk_sign_hex_also_accepted():
    """Старый формат: hex-подпись по vk_*."""
    params = _fresh()
    vk_only = sorted((k, v) for k, v in params.items() if k.startswith("vk_"))
    data = "&".join(f"{k}={v}" for k, v in vk_only)
    hexsign = hmac.new(SECRET.encode(), data.encode(), hashlib.sha256).hexdigest()
    q = "?" + "&".join(f"{k}={v}" for k, v in params.items()) + f"&sign={hexsign}"
    assert verify_vk_launch_params(q, SECRET) == {"vk_app_id": "100500", "vk_user_id": "123456"}


def test_vk_sign_wrong_secret():
    assert verify_vk_launch_params(_query(_fresh(), SECRET), "other-secret") is None


def test_vk_sign_tampered_user_id():
    q = _query(_fresh(), SECRET).replace("vk_user_id=123456", "vk_user_id=999999")
    assert verify_vk_launch_params(q, SECRET) is None


def test_vk_sign_expired():
    params = _fresh(vk_ts=str(int(time.time()) - 100000))
    assert verify_vk_launch_params(_query(params, SECRET), SECRET) is None


def test_vk_missing_sign():
    params = _fresh()
    q = "?" + "&".join(f"{k}={v}" for k, v in params.items())
    assert verify_vk_launch_params(q, SECRET) is None


def test_vk_missing_user_id():
    params = {k: v for k, v in _fresh().items() if k != "vk_user_id"}
    assert verify_vk_launch_params(_query(params, SECRET), SECRET) is None


def test_vk_empty_secret_returns_none():
    assert verify_vk_launch_params(_query(_fresh(), SECRET), "") is None
