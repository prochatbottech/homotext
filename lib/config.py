import os
from dotenv import load_dotenv

load_dotenv()

FREE_LIMIT = int(os.getenv("FREE_LIMIT", "5"))
# Лимит длины текста за одну обработку. Бесплатная попытка короче: она должна
# показать качество на абзаце, но не заменять покупку тому, кому нужен
# документ целиком. Платный лимит ограничен сверху max_tokens модели.
FREE_TEXT_LIMIT = int(os.getenv("FREE_TEXT_LIMIT", "1500"))
PAID_TEXT_LIMIT = int(os.getenv("PAID_TEXT_LIMIT", "8000"))
# Анонимный teaser: сколько превью в час разрешено с одного IP, чтобы
# бесплатную обработку нельзя было крутить скриптом в бесконечном цикле.
PREVIEW_RATE_LIMIT = int(os.getenv("PREVIEW_RATE_LIMIT", "10"))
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

# --- Robokassa: международные (разовые) платежи для en/es/pt ---
# Robokassa рассчитывается в рублях: USD на сайте — только отображение,
# списание идёт по фиксированному курсу ROBOKASSA_USD_RATE.
ROBOKASSA_MERCHANT_LOGIN = os.getenv("ROBOKASSA_MERCHANT_LOGIN", "")
ROBOKASSA_PASSWORD1 = os.getenv("ROBOKASSA_PASSWORD1", "")
ROBOKASSA_PASSWORD2 = os.getenv("ROBOKASSA_PASSWORD2", "")
ROBOKASSA_TEST_PASSWORD1 = os.getenv("ROBOKASSA_TEST_PASSWORD1", "")
ROBOKASSA_TEST_PASSWORD2 = os.getenv("ROBOKASSA_TEST_PASSWORD2", "")
ROBOKASSA_IS_TEST = os.getenv("ROBOKASSA_IS_TEST", "0") == "1"
ROBOKASSA_HASH_ALGO = os.getenv("ROBOKASSA_HASH_ALGO", "md5")
ROBOKASSA_USD_RATE = float(os.getenv("ROBOKASSA_USD_RATE", "90"))
ROBOKASSA_TAX = os.getenv("ROBOKASSA_TAX", "none")
ROBOKASSA_SNO = os.getenv("ROBOKASSA_SNO", "")

# Фискализация 54-ФЗ через Robokassa. Самозанятый (НПД) ККТ не применяет —
# чек покупателю он формирует в «Мой налог», поэтому Receipt не передаётся,
# а авто-чек «Свободная продажа» запрещается флагом IsWithoutFreeSale.
# Включать (1) имеет смысл только при наличии кассы (ИП/ООО на ОСН/УСН).
ROBOKASSA_SEND_RECEIPT = os.getenv("ROBOKASSA_SEND_RECEIPT", "0") == "1"

# Официальные IP Robokassa для серверных уведомлений (ResultURL).
ROBOKASSA_IP_NETWORKS = ["185.59.216.65", "185.59.217.65"]

# Международные пакеты: цена задана в USD (источник истины для отображения),
# рублёвая сумма для списания считается по курсу.
INTERNATIONAL_PACKS = {
    "pro": {"name": "Monthly access", "tokens": PRO_TOKENS, "price_usd": 9, "days": 30},
    "pack_s": {"name": "Top-up S", "tokens": 50_000, "price_usd": 5},
    "pack_m": {"name": "Top-up M", "tokens": 100_000, "price_usd": 9},
    "pack_l": {"name": "Top-up L", "tokens": 250_000, "price_usd": 18},
}


def pack_price_rub(pack_id: str, discounted: bool = False) -> int:
    """Рублёвая сумма списания для международного пакета."""
    pack = INTERNATIONAL_PACKS[pack_id]
    rub = round(pack["price_usd"] * ROBOKASSA_USD_RATE)
    if discounted:
        rub = round(rub * (1 - AFFILIATE_BUYER_DISCOUNT))
    return rub


def robokassa_configured() -> bool:
    return bool(ROBOKASSA_MERCHANT_LOGIN and ROBOKASSA_PASSWORD1 and ROBOKASSA_PASSWORD2)
