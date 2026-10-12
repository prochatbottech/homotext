import os
from dotenv import load_dotenv

load_dotenv()

FREE_LIMIT = int(os.getenv("FREE_LIMIT", "5"))
PRO_PRICE_RUB = int(os.getenv("PRO_PRICE_RUB", "490"))
PRO_PRICE_STARS = int(os.getenv("PRO_PRICE_STARS", "450"))
PRO_TOKENS = int(os.getenv("PRO_TOKENS", "100000"))
BOT_TOKEN = os.getenv("BOT_TOKEN", "")
PROXY_URL = os.getenv("PROXY_URL", "")
PROXY_URL_2 = os.getenv("PROXY_URL_2", "")
PROXY_URLS = [p for p in (PROXY_URL, PROXY_URL_2) if p]

# Подписка Pro: 490₽/мес, включает 100K токенов, токены накапливаются
SUBSCRIPTION_PACKS = {
    "pro": {
        "name": "Pro подписка",
        "tokens": PRO_TOKENS,
        "price": PRO_PRICE_RUB,
        "stars": PRO_PRICE_STARS,
        "days": 30,
    },
}

# Дополнительные пакеты токенов (покупаются отдельно)
TOKEN_PACKS = {
    "pack_s": {"name": "Доппакет S", "tokens": 50_000, "price": 290, "stars": 265},
    "pack_m": {"name": "Доппакет M", "tokens": 100_000, "price": 490, "stars": 450},
    "pack_l": {"name": "Доппакет L", "tokens": 250_000, "price": 990, "stars": 900},
}

# Все пакеты (подписка + доппакеты) для API
ALL_PACKS = {**SUBSCRIPTION_PACKS, **TOKEN_PACKS}

# Партнёрская программа
AFFILIATE_L1_RATE = float(os.getenv("AFFILIATE_L1_RATE", "0.20"))
AFFILIATE_L2_RATE = float(os.getenv("AFFILIATE_L2_RATE", "0.10"))
AFFILIATE_BUYER_DISCOUNT = float(os.getenv("AFFILIATE_BUYER_DISCOUNT", "0.20"))
REFERRAL_TTL_DAYS = int(os.getenv("REFERRAL_TTL_DAYS", "30"))
ADMIN_KEY = os.getenv("ADMIN_KEY", "")
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "")

# Быстрый вход через Яндекс (oauth.yandex.ru)
YANDEX_OAUTH_CLIENT_ID = os.getenv("YANDEX_OAUTH_CLIENT_ID", "")
YANDEX_OAUTH_CLIENT_SECRET = os.getenv("YANDEX_OAUTH_CLIENT_SECRET", "")
YANDEX_OAUTH_REDIRECT_URI = os.getenv(
    "YANDEX_OAUTH_REDIRECT_URI", "https://homotext.ru/auth-callback"
)
