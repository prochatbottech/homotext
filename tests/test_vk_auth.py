import hashlib
import hmac
import time

from lib.auth import verify_vk_launch_params

SECRET = "vk-test-secret"


def _sign(params: dict, secret: str) -> str:
    s = "&".join(f"{k}={v}" for k, v in sorted(params.items()))
    return hmac.new(secret.encode(), s.encode(), hashlib.sha256).hexdigest()


def _query(params: dict, secret: str) -> str:
    all_p = dict(params)
    all_p["sign"] = _sign(params, secret)
    return "&".join(f"{k}={v}" for k, v in all_p.items())


def test_vk_sign_valid():
    params = {"vk_app_id": "100500", "vk_user_id": "123456", "vk_ts": str(int(time.time()))}
    res = verify_vk_launch_params(_query(params, SECRET), SECRET)
    assert res == {"vk_app_id": "100500", "vk_user_id": "123456"}


def test_vk_sign_wrong_secret():
    params = {"vk_app_id": "100500", "vk_user_id": "123456", "vk_ts": str(int(time.time()))}
    assert verify_vk_launch_params(_query(params, SECRET), "other-secret") is None


def test_vk_sign_tampered_user_id():
    params = {"vk_app_id": "100500", "vk_user_id": "123456", "vk_ts": str(int(time.time()))}
    q = _query(params, SECRET).replace("vk_user_id=123456", "vk_user_id=999999")
    assert verify_vk_launch_params(q, SECRET) is None


def test_vk_sign_expired():
    params = {"vk_app_id": "100500", "vk_user_id": "123456", "vk_ts": str(int(time.time()) - 100000)}
    assert verify_vk_launch_params(_query(params, SECRET), SECRET) is None


def test_vk_missing_sign():
    params = {"vk_app_id": "100500", "vk_user_id": "123456", "vk_ts": str(int(time.time()))}
    q = "&".join(f"{k}={v}" for k, v in params.items())
    assert verify_vk_launch_params(q, SECRET) is None


def test_vk_missing_user_id():
    params = {"vk_app_id": "100500", "vk_ts": str(int(time.time()))}
    assert verify_vk_launch_params(_query(params, SECRET), SECRET) is None
