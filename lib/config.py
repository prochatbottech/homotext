import os
from dotenv import load_dotenv

load_dotenv()

FREE_LIMIT = int(os.getenv("FREE_LIMIT", "5"))
# Лимит длины текста за одну обработку. Бесплатная попытка короче: она должна
# показать качество на абзаце, но не заменять покупку тому, кому нужен
# документ целиком. Платный лимит ограничен сверху max_tokens модели.
FREE_TEXT_LIMIT = int(os.getenv("FREE_TEXT_LIMIT", "1000"))
PAID_TEXT_LIMIT = int(os.getenv("PAID_TEXT_LIMIT", "8000"))
# Инструменты текстовой студии. humanize — единственный с бесплатным тиром,
# остальные доступны только при наличии баланса токенов.
TOOLS = (
    "humanize",
    "paraphrase",
    "summarize",
    "expand",
    "generate",
    "detect",
    "grammar",
)
# Потолок длины ВЫВОДА для generate (защита от неконтролируемого расхода).
GENERATE_MAX_CHARS = int(os.getenv("GENERATE_MAX_CHARS", "2000"))
# Анонимный teaser: сколько превью в час разрешено с одного IP, чтобы
# бесплатную обработку нельзя было крутить скриптом в бесконечном цикле.
PREVIEW_RATE_LIMIT = int(os.getenv("PREVIEW_RATE_LIMIT", "10"))
# Дневной потолок бесплатного тира (в токенах). Защищает от накрутки новыми
# регистрациями: когда за сутки бесплатные попытки съели больше — они ставятся
# на паузу, а платный тир (токены/подписка) продолжает работать.
# 2 млн токенов ≈ 170–340 ₽ себестоимости в зависимости от peak/off-peak.
DAILY_FREE_TOKEN_BUDGET = int(os.getenv("DAILY_FREE_TOKEN_BUDGET", "2000000"))
# Бесплатные попытки только у аккаунтов с привязанным Telegram или Яндексом.
# Причина: фермить соцаккаунты кратно дороже, чем одноразовые почты. Аккаунт
# с токенами/подпиской работает всегда — правило ограничивает только «бесплатно».
FREE_TIER_REQUIRES_SOCIAL = os.getenv("FREE_TIER_REQUIRES_SOCIAL", "1") == "1"
# Telegram-id владельца для алертов (срабатывание потолка и т.п.). Пусто — алерты выключены.
ALERT_TELEGRAM_ID = os.getenv("ALERT_TELEGRAM_ID", "").strip()
PRO_PRICE_RUB = int(os.getenv("PRO_PRICE_RUB", "490"))
PRO_TOKENS = int(os.getenv("PRO_TOKENS", "100000"))
BOT_TOKEN = os.getenv("BOT_TOKEN", "")
PROXY_URL = os.getenv("PROXY_URL", "")
PROXY_URL_2 = os.getenv("PROXY_URL_2", "")
PROXY_URLS = [p for p in (PROXY_URL, PROXY_URL_2) if p]

# Самопроверка детектором ИИ в humanize (adversarial gate). Только для
# академической семьи стилей; дополнительные LLM-вызовы стоят токенов, поэтому
# гейт отключаем флагом. Порог — выше него результат отправляется на повтор.
HUMANIZE_DETECT_GATE = os.getenv("HUMANIZE_DETECT_GATE", "1") == "1"
DETECT_GATE_THRESHOLD = float(os.getenv("DETECT_GATE_THRESHOLD", "55"))
DETECT_GATE_MAX_RETRIES = int(os.getenv("DETECT_GATE_MAX_RETRIES", "1"))
# Блендинг детектора: вес LLM-оценки (остальное — детерминированные сигналы).
DETECT_LLM_WEIGHT = float(os.getenv("DETECT_LLM_WEIGHT", "0.6"))

# Доступ Pro на 30 дней: 490₽, включает 100K токенов (разовый платёж без автопродления)
SUBSCRIPTION_PACKS = {
    "pro": {
        "name": "Доступ на 1 месяц",
        "tokens": PRO_TOKENS,
        "price": PRO_PRICE_RUB,
        "days": 30,
    },
}

# Дополнительные пакеты токенов (покупаются отдельно)
TOKEN_PACKS = {
    "pack_s": {"name": "Доппакет S", "tokens": 50_000, "price": 290},
    "pack_m": {"name": "Доппакет M", "tokens": 100_000, "price": 490},
    "pack_l": {"name": "Доппакет L", "tokens": 250_000, "price": 990},
}

# Все пакеты (подписка + доппакеты) для API
ALL_PACKS = {**SUBSCRIPTION_PACKS, **TOKEN_PACKS}

# --- RouterAI: единый OpenAI-совместимый шлюз (тариф PRO+) ---
ROUTERAI_BASE_URL = os.getenv("ROUTERAI_BASE_URL", "https://routerai.ru/api/v1")
ROUTERAI_API_KEY = os.getenv("ROUTERAI_API_KEY", "")

# Модели тарифа PRO+ (точные слаги RouterAI; меняются без правки кода).
PRO_PLUS_MODEL_EXTRACT = os.getenv("PRO_PLUS_MODEL_EXTRACT", "deepseek/deepseek-v4-pro")
PRO_PLUS_MODEL_PRIMARY = os.getenv("PRO_PLUS_MODEL_PRIMARY", "anthropic/claude-sonnet-4.6")
PRO_PLUS_MODEL_FALLBACK = os.getenv("PRO_PLUS_MODEL_FALLBACK", "qwen/qwen4-max")

# Параметры пайплайна и детектора PRO+.
PRO_PLUS_CHUNK_MIN_CHARS = int(os.getenv("PRO_PLUS_CHUNK_MIN_CHARS", "900"))
PRO_PLUS_CHUNK_MAX_CHARS = int(os.getenv("PRO_PLUS_CHUNK_MAX_CHARS", "1200"))
PRO_PLUS_DETECTOR_THRESHOLD = float(os.getenv("PRO_PLUS_DETECTOR_THRESHOLD", "0.62"))
PRO_PLUS_MAX_FALLBACK_RATIO = float(os.getenv("PRO_PLUS_MAX_FALLBACK_RATIO", "0.40"))
LOCAL_DETECTOR_URL = os.getenv("LOCAL_DETECTOR_URL", "http://localhost:8005/score").strip() or "http://localhost:8005/score"

# Квоты знаков тарифа PRO+.
PRO_PLUS_MONTHLY_CHARS = int(os.getenv("PRO_PLUS_MONTHLY_CHARS", "250000"))
PRO_PLUS_MIN_BILLABLE = int(os.getenv("PRO_PLUS_MIN_BILLABLE", "300"))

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

# Быстрый вход через Google — для международных пользователей (en/es/pt).
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "")
GOOGLE_REDIRECT_URI = os.getenv(
    "GOOGLE_REDIRECT_URI", "https://homotext.ru/auth-callback"
)

# VK Mini App: вход внутри ВКонтакте по launch-параметрам (sign).
VK_APP_ID = os.getenv("VK_APP_ID", "")
VK_CLIENT_SECRET = os.getenv("VK_CLIENT_SECRET", "")
VK_SERVICE_TOKEN = os.getenv("VK_SERVICE_TOKEN", "")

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
