# -*- coding: utf-8 -*-
"""Пинг IndexNow для новых/изменённых URL (ускоряет индексацию Bing/Yandex/Seznam).

Ключ подтверждается файлом по адресу https://<HOST>/<KEY>.txt (лежит в
frontend/public, отдаётся nginx с корня). Запускается после деплоя фронта.

Usage:
    python scripts/indexnow.py [extra_url ...]
"""

import json
import sys
import urllib.error
import urllib.request

HOST = "homotext.ru"
KEY = "4a7f2c9e1b5d4a3f8c6e2b7d9a5f1c0"
KEY_LOCATION = f"https://{HOST}/{KEY}.txt"

# Эндпоинты: основной + зеркало Яндекса (Yandex читает IndexNow).
ENDPOINTS = [
    "https://api.indexnow.org/indexnow",
    "https://yandex.com/indexnow",
]

SLUGS = [
    "quillbot",
    "killer-antiplagiat",
    "retext-ai",
    "stealthwriter",
    "chatgpt",
    "wordai",
    "prostotext",
]


def build_urls() -> list[str]:
    urls = []
    for slug in SLUGS:
        urls.append(f"https://{HOST}/alternatives/{slug}")
        for lang in ("en", "es", "pt"):
            urls.append(f"https://{HOST}/{lang}/alternatives/{slug}")
    # Индексная страница хаба — тоже отправляем.
    urls.append(f"https://{HOST}/alternatives")
    for lang in ("en", "es", "pt"):
        urls.append(f"https://{HOST}/{lang}/alternatives")
    # Кластер «ИИ-детектор» (ru на корне, en/es/pt — с префиксом).
    urls.append(f"https://{HOST}/ai-detector")
    for lang in ("en", "es", "pt"):
        urls.append(f"https://{HOST}/{lang}/ai-detector")
    return urls


def ping(endpoint: str, url_list: list[str]) -> int:
    payload = {
        "host": HOST,
        "key": KEY,
        "keyLocation": KEY_LOCATION,
        "urlList": url_list,
    }
    req = urllib.request.Request(
        endpoint,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json; charset=utf-8"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception as e:
        print(f"  {endpoint}: {type(e).__name__}: {str(e)[:120]}")
        return -1


def main() -> int:
    urls = build_urls() + [u for u in sys.argv[1:] if u]
    print(f"IndexNow: {len(urls)} URL, key {KEY}")
    ok = True
    for ep in ENDPOINTS:
        code = ping(ep, urls)
        print(f"  {ep} -> {code}")
        if code not in (200, 202):
            ok = False
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
