"""Общие фикстуры тестов.

Тесты работают на НАСТОЯЩЕЙ схеме из lib.database.init_db, только во временном
файле БД: monkeypatch подменяет DB_PATH, прод-база не затрагивается.
"""

import pytest

from lib import database


@pytest.fixture
async def db(tmp_path, monkeypatch):
    monkeypatch.setattr(database, "DB_PATH", str(tmp_path / "test.db"))
    await database.init_db()
    conn = await database.get_db()
    try:
        yield conn
    finally:
        await conn.close()


@pytest.fixture
def make_user(db):
    """Создать пользователя с подпиской. Возвращает user_id."""

    async def _make(
        user_id: str = "user-1",
        *,
        email: str | None = None,
        telegram_id: str | None | object = ...,
        balance: int = 0,
        status: str = "free",
        social: bool = True,
        sub_active: bool = False,
    ) -> str:
        # По умолчанию аккаунт привязан к Telegram: бесплатные попытки требуют
        # соцвхода (FREE_TIER_REQUIRES_SOCIAL). social=False — «только email».
        if telegram_id is ...:
            telegram_id = f"tg-{user_id}" if social else None
        # sub_active=True — действующий оплаченный период: платные инструменты
        # (перефразировка и остальные) требуют именно его, а не просто баланса.
        expires = "2099-01-01 00:00:00" if sub_active else None
        if sub_active:
            status = "pro"
        await db.execute(
            "INSERT INTO users (id, email, telegram_id, referral_code) VALUES (?, ?, ?, ?)",
            (user_id, email, telegram_id, "ref" + user_id[-4:]),
        )
        await db.execute(
            "INSERT INTO subscriptions (user_id, status, tokens_balance, expires_at)"
            " VALUES (?, ?, ?, ?)",
            (user_id, status, balance, expires),
        )
        await db.commit()
        return user_id

    return _make


@pytest.fixture
def add_usage(db):
    """Записать N использований (строк в usage) для пользователя."""

    async def _add(user_id: str, count: int = 1, tokens: int = 100) -> None:
        for _ in range(count):
            await db.execute(
                "INSERT INTO usage (user_id, input_length, tokens_used) VALUES (?, ?, ?)",
                (user_id, 100, tokens),
            )
        await db.commit()

    return _add
