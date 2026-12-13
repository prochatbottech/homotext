import secrets
import uuid


def generate_referral_code() -> str:
    """Случайный 8-символьный код (без неоднозначных символов)."""
    alphabet = "abcdefghjkmnpqrstuvwxyz23456789"
    return "".join(secrets.choice(alphabet) for _ in range(8))


async def get_or_create_user_by_telegram(
    db, telegram_id: str, username: str = "", first_name: str = "", ref_code: str | None = None
) -> str:
    """Найти пользователя по telegram_id или создать. Возвращает users.id."""
    cursor = await db.execute(
        "SELECT id FROM users WHERE telegram_id = ?", (telegram_id,)
    )
    row = await cursor.fetchone()
    if row:
        return row["id"]

    user_id = str(uuid.uuid4())
    code = generate_referral_code()
    await db.execute(
        "INSERT INTO users (id, telegram_id, username, first_name, referral_code) VALUES (?, ?, ?, ?, ?)",
        (user_id, telegram_id, username, first_name, code),
    )
    await db.execute(
        "INSERT OR IGNORE INTO subscriptions (user_id) VALUES (?)", (user_id,)
    )
    await apply_referral(db, user_id, ref_code)
    await db.commit()
    return user_id


def normalize_email(email: str | None) -> str:
    return (email or "").strip().lower()


async def find_by_yandex_id(db, yandex_id: str) -> str | None:
    cursor = await db.execute("SELECT id FROM users WHERE yandex_id = ?", (yandex_id,))
    row = await cursor.fetchone()
    return row["id"] if row else None


async def find_by_email(db, email: str | None) -> str | None:
    email = normalize_email(email)
    if not email:
        return None
    cursor = await db.execute("SELECT id FROM users WHERE email = ?", (email,))
    row = await cursor.fetchone()
    return row["id"] if row else None


async def attach_yandex(
    db,
    user_id: str,
    yandex_id: str,
    email: str = "",
    first_name: str = "",
    overwrite: bool = False,
    verify_email: bool = False,
) -> None:
    """Привязать yandex_id (и, если можно, email) к существующему аккаунту.

    - yandex_id пишем, если у аккаунта его нет, он совпадает, или overwrite=True;
      чужой yandex_id при overwrite=False не трогаем.
    - email пишем только в пустую колонку — никогда не перезатираем существующий.
    - first_name заполняем только в пустую колонку.
    Без commit — вызывающий коммитит.
    """
    cursor = await db.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    row = await cursor.fetchone()
    if not row:
        return

    email = normalize_email(email)
    sets: list[str] = []
    values: list = []

    current_yandex = (row["yandex_id"] or "").strip()
    if not current_yandex or overwrite or current_yandex == yandex_id:
        sets.append("yandex_id = ?")
        values.append(yandex_id)

    if email and not (row["email"] or "").strip():
        sets.append("email = ?")
        values.append(email)
        sets.append("email_verified = 1")
    if verify_email and email and normalize_email(row["email"]) == email:
        sets.append("email_verified = 1")

    if first_name and not (row["first_name"] or "").strip():
        sets.append("first_name = ?")
        values.append(first_name)

    if not sets:
        return
    values.append(user_id)
    await db.execute(f"UPDATE users SET {', '.join(sets)} WHERE id = ?", tuple(values))


async def register_by_yandex(
    db, yandex_id: str, email: str = "", first_name: str = "", ref_code: str | None = None
) -> str:
    """Создать новый аккаунт по данным Яндекса. Возвращает users.id. Без commit."""
    email = normalize_email(email)
    user_id = str(uuid.uuid4())
    # Email из Яндекса уже подтверждён провайдером.
    await db.execute(
        """INSERT INTO users (id, yandex_id, email, first_name, referral_code, email_verified)
           VALUES (?, ?, ?, ?, ?, ?)""",
        (user_id, yandex_id, email or None, first_name, generate_referral_code(), 1 if email else 0),
    )
    await db.execute(
        "INSERT OR IGNORE INTO subscriptions (user_id) VALUES (?)", (user_id,)
    )
    await apply_referral(db, user_id, ref_code)
    return user_id


async def login_by_yandex(
    db, yandex_id: str, email: str = "", first_name: str = ""
) -> str | None:
    """Найти существующий аккаунт для этого Яндекса. None — не найден (не создаёт!).

    Сначала по yandex_id; иначе по совпадающему email — тогда привязываем yandex_id
    к найденному аккаунту. Без commit — вызывающий коммитит.
    """
    user_id = await find_by_yandex_id(db, yandex_id)
    if user_id:
        return user_id

    user_id = await find_by_email(db, email)
    if not user_id:
        return None

    await attach_yandex(db, user_id, yandex_id, email, first_name, verify_email=True)
    return user_id


async def find_by_google_id(db, google_id: str) -> str | None:
    cursor = await db.execute("SELECT id FROM users WHERE google_id = ?", (google_id,))
    row = await cursor.fetchone()
    return row["id"] if row else None


async def attach_google(
    db,
    user_id: str,
    google_id: str,
    email: str = "",
    first_name: str = "",
    overwrite: bool = False,
    verify_email: bool = False,
) -> None:
    """Привязать google_id (и, если можно, email) к аккаунту. Зеркало attach_yandex."""
    cursor = await db.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    row = await cursor.fetchone()
    if not row:
        return

    email = normalize_email(email)
    sets: list[str] = []
    values: list = []

    current_google = (row["google_id"] or "").strip()
    if not current_google or overwrite or current_google == google_id:
        sets.append("google_id = ?")
        values.append(google_id)

    if email and not (row["email"] or "").strip():
        sets.append("email = ?")
        values.append(email)
        sets.append("email_verified = 1")
    if verify_email and email and normalize_email(row["email"]) == email:
        sets.append("email_verified = 1")

    if first_name and not (row["first_name"] or "").strip():
        sets.append("first_name = ?")
        values.append(first_name)

    if not sets:
        return
    values.append(user_id)
    await db.execute(f"UPDATE users SET {', '.join(sets)} WHERE id = ?", tuple(values))


async def register_by_google(
    db, google_id: str, email: str = "", first_name: str = "", ref_code: str | None = None
) -> str:
    """Создать аккаунт по данным Google. Возвращает users.id. Без commit."""
    email = normalize_email(email)
    user_id = str(uuid.uuid4())
    # Email из Google уже подтверждён провайдером.
    await db.execute(
        """INSERT INTO users (id, google_id, email, first_name, referral_code, email_verified)
           VALUES (?, ?, ?, ?, ?, ?)""",
        (user_id, google_id, email or None, first_name, generate_referral_code(), 1 if email else 0),
    )
    await db.execute(
        "INSERT OR IGNORE INTO subscriptions (user_id) VALUES (?)", (user_id,)
    )
    await apply_referral(db, user_id, ref_code)
    return user_id


async def login_by_google(
    db, google_id: str, email: str = "", first_name: str = ""
) -> str | None:
    """Найти аккаунт для этого Google. None — не найден (не создаёт!).

    Сначала по google_id; иначе по совпадающему email — тогда привязываем
    google_id к найденному аккаунту. Без commit — вызывающий коммитит.
    """
    user_id = await find_by_google_id(db, google_id)
    if user_id:
        return user_id

    user_id = await find_by_email(db, email)
    if not user_id:
        return None

    await attach_google(db, user_id, google_id, email, first_name, verify_email=True)
    return user_id


async def find_by_vk_id(db, vk_id: str) -> str | None:
    cursor = await db.execute("SELECT id FROM users WHERE vk_id = ?", (vk_id,))
    row = await cursor.fetchone()
    return row["id"] if row else None


async def attach_vk(
    db, user_id: str, vk_id: str, first_name: str = "", overwrite: bool = False
) -> None:
    """Привязать vk_id к аккаунту (пустая/совпадающая колонка). Без commit."""
    cursor = await db.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    row = await cursor.fetchone()
    if not row:
        return
    sets: list[str] = []
    values: list = []
    current_vk = (row["vk_id"] or "").strip()
    if not current_vk or overwrite or current_vk == vk_id:
        sets.append("vk_id = ?")
        values.append(vk_id)
    if first_name and not (row["first_name"] or "").strip():
        sets.append("first_name = ?")
        values.append(first_name)
    if not sets:
        return
    values.append(user_id)
    await db.execute(f"UPDATE users SET {', '.join(sets)} WHERE id = ?", tuple(values))


async def register_by_vk(
    db, vk_id: str, first_name: str = "", ref_code: str | None = None
) -> str:
    """Создать аккаунт по vk_id (VK Mini App, без email). Без commit."""
    user_id = str(uuid.uuid4())
    await db.execute(
        """INSERT INTO users (id, vk_id, first_name, referral_code)
           VALUES (?, ?, ?, ?)""",
        (user_id, vk_id, first_name, generate_referral_code()),
    )
    await db.execute(
        "INSERT OR IGNORE INTO subscriptions (user_id) VALUES (?)", (user_id,)
    )
    await apply_referral(db, user_id, ref_code)
    return user_id


async def login_by_vk(db, vk_id: str) -> str | None:
    """Найти аккаунт по vk_id. None — не найден (не создаёт)."""
    return await find_by_vk_id(db, vk_id)


async def get_user_id_from_token(db, token: str) -> str | None:
    cursor = await db.execute(
        "SELECT user_id FROM sessions WHERE token = ? AND expires_at > CURRENT_TIMESTAMP",
        (token,),
    )
    row = await cursor.fetchone()
    return row["user_id"] if row else None


async def get_user_id_from_api_key(db, key: str) -> str | None:
    from lib.auth import hash_api_key

    if not key:
        return None
    cursor = await db.execute(
        "SELECT id FROM users WHERE api_key_hash = ?", (hash_api_key(key),)
    )
    row = await cursor.fetchone()
    return row["id"] if row else None


async def get_user(db, user_id: str):
    cursor = await db.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    return await cursor.fetchone()


async def resolve_referrer(db, ref_code: str | None) -> str | None:
    """Найти user_id по реферальному коду. None, если код не найден."""
    if not ref_code:
        return None
    cursor = await db.execute(
        "SELECT id FROM users WHERE referral_code = ?", (ref_code.strip(),)
    )
    row = await cursor.fetchone()
    return row["id"] if row else None


async def apply_referral(db, user_id: str, ref_code: str | None) -> None:
    """Привязать referred_by (первый реферал выигрывает). Без commit — вызывающий коммитит."""
    if not ref_code:
        return
    cursor = await db.execute("SELECT referred_by FROM users WHERE id = ?", (user_id,))
    row = await cursor.fetchone()
    if not row or row["referred_by"]:
        return  # уже привязан
    referrer_id = await resolve_referrer(db, ref_code)
    if not referrer_id or referrer_id == user_id:
        return  # невалидный код или self-referral
    await db.execute(
        "UPDATE users SET referred_by = ? WHERE id = ?", (referrer_id, user_id)
    )


async def get_referred_by(db, user_id: str) -> str | None:
    cursor = await db.execute("SELECT referred_by FROM users WHERE id = ?", (user_id,))
    row = await cursor.fetchone()
    return row["referred_by"] if row else None


async def apply_ref_source(db, user_id: str, payload: str) -> bool:
    """Записать источник атрибуции из диплинка `?start=src_*`. Первый выигрывает."""
    payload = (payload or "").strip().lower()
    if not payload.startswith("src_"):
        return False
    source = payload[4:].strip()
    if not source:
        return False
    cursor = await db.execute(
        "UPDATE users SET ref_source = ? WHERE id = ? AND ref_source IS NULL",
        (source, user_id),
    )
    await db.commit()
    return cursor.rowcount > 0


async def merge_users(db, target_id: str, absorbed_id: str) -> None:
    """Слить absorbed_id в target_id: перенести баланс/usage/telegram-данные,
    удалить absorbed. Не делает commit — вызывающий коммитит."""
    if target_id == absorbed_id:
        return

    target = await get_user(db, target_id)
    absorbed = await get_user(db, absorbed_id)
    if not target or not absorbed:
        return

    # 1. Баланс токенов
    cur = await db.execute(
        "SELECT tokens_balance FROM subscriptions WHERE user_id = ?", (absorbed_id,)
    )
    ab_sub = await cur.fetchone()
    if ab_sub and ab_sub["tokens_balance"]:
        await db.execute(
            """INSERT INTO subscriptions (user_id, status, tokens_balance)
               VALUES (?, 'pro', ?)
               ON CONFLICT(user_id) DO UPDATE SET
               tokens_balance = tokens_balance + ?,
               status = CASE WHEN excluded.tokens_balance > 0 THEN 'pro' ELSE subscriptions.status END""",
            (target_id, ab_sub["tokens_balance"], ab_sub["tokens_balance"]),
        )

    # 2. Usage
    await db.execute("UPDATE usage SET user_id = ? WHERE user_id = ?", (target_id, absorbed_id))

    # 3. Перенос telegram-данных (если у target их нет)
    if not target["telegram_id"] and absorbed["telegram_id"]:
        # сначала очистить у absorbed, затем записать в target (иначе UNIQUE)
        tg_id = absorbed["telegram_id"]
        await db.execute("UPDATE users SET telegram_id = NULL WHERE id = ?", (absorbed_id,))
        await db.execute(
            "UPDATE users SET telegram_id = ?, username = ?, first_name = ? WHERE id = ?",
            (tg_id, absorbed["username"], absorbed["first_name"], target_id),
        )
    elif absorbed["telegram_id"]:
        # у обоих есть telegram — очищаем у absorbed, чтобы не было конфликта UNIQUE
        await db.execute(
            "UPDATE users SET telegram_id = NULL WHERE id = ?", (absorbed_id,)
        )

    # 4. Referral-связь: target сохраняет свою, если есть; иначе наследует absorbed
    if not target["referred_by"] and absorbed["referred_by"]:
        await db.execute("UPDATE users SET referred_by = ? WHERE id = ?", (absorbed["referred_by"], target_id))

    # 5. Перенести сессии и комиссии, затем удалить absorbed
    await db.execute("UPDATE sessions SET user_id = ? WHERE user_id = ?", (target_id, absorbed_id))
    await db.execute("UPDATE affiliate_commissions SET parent_user_id = ? WHERE parent_user_id = ?", (target_id, absorbed_id))
    await db.execute("UPDATE affiliate_commissions SET buyer_user_id = ? WHERE buyer_user_id = ?", (target_id, absorbed_id))
    await db.execute("DELETE FROM subscriptions WHERE user_id = ?", (absorbed_id,))
    await db.execute("DELETE FROM users WHERE id = ?", (absorbed_id,))
