import aiosqlite
import os
import secrets

from lib.config import FREE_LIMIT

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "homotext.db")


async def get_db():
    db = await aiosqlite.connect(DB_PATH)
    db.row_factory = aiosqlite.Row
    await db.execute("PRAGMA busy_timeout = 5000")
    return db


async def init_db():
    db = await get_db()

    # Миграция: если users ещё в старой схеме (колонка user_id, а не id) — пересоздаём.
    cursor = await db.execute("PRAGMA table_info(users)")
    cols = [row[1] for row in await cursor.fetchall()]
    if cols and "user_id" in cols and "id" not in cols:
        await db.execute("DROP TABLE users")
        await db.execute("DROP TABLE usage")
        await db.execute("DROP TABLE subscriptions")

    await db.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE,
            password_hash TEXT,
            telegram_id TEXT UNIQUE,
            yandex_id TEXT UNIQUE,
            google_id TEXT UNIQUE,
            username TEXT,
            first_name TEXT,
            email_verified INTEGER NOT NULL DEFAULT 0,
            referral_code TEXT,
            referred_by TEXT,
            avatar_url TEXT,
            is_admin INTEGER NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS usage (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            input_length INTEGER NOT NULL,
            tokens_used INTEGER NOT NULL,
            kind TEXT,
            tool TEXT DEFAULT 'humanize',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS subscriptions (
            user_id TEXT PRIMARY KEY,
            status TEXT DEFAULT 'free',
            tokens_balance INTEGER NOT NULL DEFAULT 0,
            stars_paid INTEGER DEFAULT 0,
            subscribed_at TIMESTAMP,
            expires_at TIMESTAMP,
            payment_method_id TEXT
        );

        CREATE TABLE IF NOT EXISTS sessions (
            token TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            expires_at TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS verification_codes (
            email TEXT PRIMARY KEY,
            code TEXT NOT NULL,
            expires_at TIMESTAMP NOT NULL
        );

        CREATE TABLE IF NOT EXISTS affiliate_commissions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            parent_user_id TEXT NOT NULL,
            buyer_user_id TEXT NOT NULL,
            level INTEGER NOT NULL,
            pack_id TEXT NOT NULL,
            amount_rub INTEGER NOT NULL,
            paid INTEGER NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)

    # Миграция: добавить email_verified, если колонки нет (для уже существующих БД).
    cursor = await db.execute("PRAGMA table_info(users)")
    cols = [row[1] for row in await cursor.fetchall()]
    if cols and "email_verified" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0")
    if cols and "referral_code" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN referral_code TEXT")
    if cols and "referred_by" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN referred_by TEXT")
    if cols and "avatar_url" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN avatar_url TEXT")
    if cols and "is_admin" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0")
    if cols and "yandex_id" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN yandex_id TEXT")
    if cols and "google_id" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN google_id TEXT")
    if cols and "vk_id" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN vk_id TEXT")
    # Язык интерфейса бота и «своя инструкция» к очеловечиванию — переживают
    # рестарт бота (в отличие от context.user_data).
    if cols and "lang" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN lang TEXT")
    if cols and "tone" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN tone TEXT")
    # Присутствие: последний заход в приложение, последнее обращение к боту
    # и известный статус подписки на бота ('active' | 'blocked').
    if cols and "last_seen" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN last_seen TIMESTAMP")
    if cols and "last_bot_seen" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN last_bot_seen TIMESTAMP")
    if cols and "bot_status" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN bot_status TEXT")
    if cols and "ref_source" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN ref_source TEXT")
    # Долгоживущий API-ключ для MCP/внешних клиентов (храним хэш + префикс).
    if cols and "api_key_hash" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN api_key_hash TEXT")
    if cols and "api_key_prefix" not in cols:
        await db.execute("ALTER TABLE users ADD COLUMN api_key_prefix TEXT")

    # Миграция: добавить payment_method_id в subscriptions (для автоплатежей).
    cursor = await db.execute("PRAGMA table_info(subscriptions)")
    sub_cols = [row[1] for row in await cursor.fetchall()]
    if sub_cols and "payment_method_id" not in sub_cols:
        await db.execute("ALTER TABLE subscriptions ADD COLUMN payment_method_id TEXT")
    if sub_cols and "retry_count" not in sub_cols:
        await db.execute("ALTER TABLE subscriptions ADD COLUMN retry_count INTEGER NOT NULL DEFAULT 0")

    # Тип запроса в usage: бесплатная попытка или оплаченная. Нужен для дневного
    # потолка бесплатного тира — иначе накрутку не отличить от оплаченных прогонов.
    cursor = await db.execute("PRAGMA table_info(usage)")
    usage_cols = [row[1] for row in await cursor.fetchall()]
    if usage_cols and "kind" not in usage_cols:
        await db.execute("ALTER TABLE usage ADD COLUMN kind TEXT")
        # Бэкфилл: первые FREE_LIMIT записей каждого пользователя — бесплатные.
        await db.execute(
            f"""UPDATE usage SET kind = CASE WHEN id IN (
                    SELECT id FROM (
                        SELECT id, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY id) AS rn
                        FROM usage
                    ) WHERE rn <= {FREE_LIMIT}
                ) THEN 'free' ELSE 'paid' END"""
        )
    if usage_cols and "tool" not in usage_cols:
        # Инструмент текстовой студии, который сгенерил запись (аналитика).
        await db.execute("ALTER TABLE usage ADD COLUMN tool TEXT DEFAULT 'humanize'")

    # Идемпотентность webhook: payment_id уже обработанных платежей.
    await db.execute("""
        CREATE TABLE IF NOT EXISTS processed_payments (
            payment_id TEXT PRIMARY KEY,
            processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Анонимные превью (teaser/gate): результат хранится до регистрации,
    # привязка revealed_by делает раскрытие идемпотентным.
    await db.execute("""
        CREATE TABLE IF NOT EXISTS previews (
            id TEXT PRIMARY KEY,
            ip TEXT,
            humanized TEXT NOT NULL,
            tokens_used INTEGER NOT NULL,
            input_length INTEGER NOT NULL,
            revealed_by TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Заказы: строка создаётся ДО обращения к ЮKassa, поэтому повторный клик
    # переиспользует тот же платёж, а не создаёт второе списание.
    await db.execute("""
        CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            pack_id TEXT NOT NULL,
            amount_rub INTEGER NOT NULL,
            discounted INTEGER NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'pending',
            payment_id TEXT,
            confirmation_url TEXT,
            return_url TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            expires_at TIMESTAMP NOT NULL,
            paid_at TIMESTAMP
        )
    """)
    # Один незакрытый заказ на пару (пользователь, пакет).
    await db.execute("""
        CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_pending
        ON orders(user_id, pack_id) WHERE status = 'pending'
    """)
    await db.execute(
        "CREATE INDEX IF NOT EXISTS idx_orders_payment ON orders(payment_id)"
    )

    # Тариф PRO+: учёт квот знаков и аудит расходов (SQLite-вариант ТЗ).
    await db.execute("""
        CREATE TABLE IF NOT EXISTS user_quotas (
            user_id TEXT PRIMARY KEY,
            tier TEXT NOT NULL DEFAULT 'free',
            monthly_limit INTEGER NOT NULL DEFAULT 0,
            monthly_used INTEGER NOT NULL DEFAULT 0,
            addon_balance INTEGER NOT NULL DEFAULT 0,
            reserved_chars INTEGER NOT NULL DEFAULT 0,
            period_ends_at TIMESTAMP NOT NULL,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    """)
    await db.execute("""
        CREATE TABLE IF NOT EXISTS usage_logs (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            task_id TEXT NOT NULL UNIQUE,
            tier TEXT NOT NULL,
            input_chars INTEGER NOT NULL,
            output_chars INTEGER,
            chunks_total INTEGER NOT NULL DEFAULT 0,
            fallback_chunks INTEGER NOT NULL DEFAULT 0,
            models_used TEXT NOT NULL DEFAULT '{}',
            estimated_cost_rub REAL,
            status TEXT NOT NULL DEFAULT 'reserved',
            error_message TEXT,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    """)
    await db.execute(
        "CREATE INDEX IF NOT EXISTS idx_usage_logs_user_id ON usage_logs(user_id)"
    )
    await db.execute(
        "CREATE INDEX IF NOT EXISTS idx_usage_logs_status ON usage_logs(status)"
    )

    # Уникальность referral_code через индекс (ALTER ADD COLUMN не поддерживает UNIQUE).
    await db.execute(
        "CREATE UNIQUE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code)"
    )

    # Уникальность yandex_id — тот же приём, что и с referral_code.
    await db.execute(
        "CREATE UNIQUE INDEX IF NOT EXISTS idx_users_yandex_id ON users(yandex_id)"
    )
    # Уникальность google_id — для входа через Google.
    await db.execute(
        "CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id)"
    )
    # Уникальность vk_id — для входа через VK Mini App.
    await db.execute(
        "CREATE UNIQUE INDEX IF NOT EXISTS idx_users_vk_id ON users(vk_id)"
    )

    # Бэкфилл: выдать реферальный код всем старым пользователям без кода.
    alphabet = "abcdefghjkmnpqrstuvwxyz23456789"
    cursor = await db.execute("SELECT id FROM users WHERE referral_code IS NULL")
    for row in await cursor.fetchall():
        code = "".join(secrets.choice(alphabet) for _ in range(8))
        await db.execute(
            "UPDATE users SET referral_code = ? WHERE id = ? AND referral_code IS NULL",
            (code, row["id"]),
        )

    # Бутстрап: продвинуть email из ADMIN_EMAIL до администратора (самовосстановление).
    admin_email = (os.getenv("ADMIN_EMAIL", "") or "").strip().lower()
    if admin_email:
        await db.execute("UPDATE users SET is_admin = 1 WHERE email = ?", (admin_email,))

    await db.commit()
    await db.close()
