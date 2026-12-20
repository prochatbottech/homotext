"""Квоты знаков тарифа PRO+ (Quota Ledger).

Оплата — по знакам, а не по токенам: месячный лимит `monthly_limit` +
бессрочный `addon_balance`. Знаки резервируются ДО обработки, списываются
после успеха (`commit`), возвращаются при сбое (`release`).

SQLite-эквивалент `SELECT ... FOR UPDATE`: каждый шаг — одна атомарная
UPDATE-операция с guard-условием в WHERE; SQLite выполняет её под write-lock,
поэтому конкурентные запросы одного пользователя не могут увести баланс
в минус. `busy_timeout=5000` (из get_db) разруливает ожидание блокировки.
"""

import json
import re
import uuid
from datetime import datetime, timedelta, timezone


class QuotaError(Exception):
    """Базовая ошибка квот."""


class QuotaExceeded(QuotaError):
    """Не хватает знаков на обработку."""

    def __init__(self, deficit: int):
        self.deficit = deficit
        super().__init__(f"не хватает {deficit} знаков")


_WS_RE = re.compile(r"\s+")


def normalize_text(text: str) -> str:
    """Схлопнуть множественные пробелы и пустые строки."""
    return _WS_RE.sub(" ", (text or "").strip())


def billable_chars(text: str) -> int:
    """Сколько знаков спишется: длина нормализованного текста, минимум 300."""
    from lib.config import PRO_PLUS_MIN_BILLABLE

    return max(PRO_PLUS_MIN_BILLABLE, len(normalize_text(text)))


def _iso(dt: datetime | None = None) -> str:
    return (dt or datetime.now(timezone.utc)).isoformat()


async def ensure_quota_row(
    db,
    user_id: str,
    *,
    tier: str = "free",
    monthly_limit: int = 0,
    addon_balance: int = 0,
    period_days: int = 30,
) -> None:
    """Создать строку квот, если её ещё нет (бессрочный период — для free-строк)."""
    period_ends = _iso(datetime.now(timezone.utc) + timedelta(days=period_days))
    await db.execute(
        """INSERT OR IGNORE INTO user_quotas
               (user_id, tier, monthly_limit, monthly_used, addon_balance, reserved_chars, period_ends_at)
           VALUES (?, ?, ?, 0, ?, 0, ?)""",
        (user_id, tier, monthly_limit, addon_balance, period_ends),
    )


async def get_quota(db, user_id: str) -> dict | None:
    cursor = await db.execute(
        "SELECT * FROM user_quotas WHERE user_id = ?", (user_id,)
    )
    row = await cursor.fetchone()
    return dict(row) if row else None


async def available_chars(db, user_id: str) -> int:
    """Сколько знаков сейчас доступно (с учётом резерва)."""
    row = await get_quota(db, user_id)
    if not row:
        return 0
    monthly_left = max(0, row["monthly_limit"] - row["monthly_used"])
    return monthly_left + max(0, row["addon_balance"]) - row["reserved_chars"]


async def reserve(db, user_id: str, task_id: str, raw_text: str) -> int:
    """Зарезервировать знаки под задачу. Возвращает списанные `billable_chars`.

    Бросает QuotaExceeded(deficit) при нехватке. Атомарно: guard в WHERE той же
    UPDATE-операции, что и инкремент.
    """
    billable = billable_chars(raw_text)
    await ensure_quota_row(db, user_id)

    cursor = await db.execute(
        """UPDATE user_quotas
              SET reserved_chars = reserved_chars + ?,
                  updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ?
              AND (MAX(0, monthly_limit - monthly_used) + MAX(0, addon_balance)
                   - reserved_chars) >= ?""",
        (billable, user_id, billable),
    )
    if cursor.rowcount == 0:
        deficit = billable - max(0, await available_chars(db, user_id))
        raise QuotaExceeded(deficit)

    await db.execute(
        """INSERT INTO usage_logs (id, user_id, task_id, tier, input_chars, status)
           SELECT ?, uq.user_id, ?, uq.tier, ?, 'reserved' FROM user_quotas uq WHERE uq.user_id = ?""",
        (uuid.uuid4().hex, task_id, billable, user_id),
    )
    await db.commit()
    return billable


async def commit(db, task_id: str, output_chars: int, metrics: dict) -> None:
    """Списать зарезервированные знаки: сначала месячный лимит, остаток — из аддона.

    `metrics` — dict с полями chunks_total, fallback_chunks, models_used (dict),
    estimated_cost_rub. Атомарно одной UPDATE-операцией (monthly_limit - monthly_used
    читается из СТАРЫХ значений, поэтому сплит корректен под конкуренцией).
    """
    cursor = await db.execute(
        "SELECT user_id, input_chars, status FROM usage_logs WHERE task_id = ?",
        (task_id,),
    )
    log = await cursor.fetchone()
    if not log:
        raise QuotaError(f"задача {task_id} не найдена")
    if log["status"] != "reserved":
        raise QuotaError(f"задача {task_id} в статусе {log['status']}")

    billable = log["input_chars"]
    await db.execute(
        """UPDATE user_quotas
              SET reserved_chars = MAX(0, reserved_chars - :b),
                  monthly_used = monthly_used + MIN(:b, MAX(0, monthly_limit - monthly_used)),
                  addon_balance = MAX(0, addon_balance
                      - MAX(0, :b - (monthly_limit - monthly_used))),
                  updated_at = CURRENT_TIMESTAMP
            WHERE user_id = :u""",
        {"b": billable, "u": log["user_id"]},
    )
    await db.execute(
        """UPDATE usage_logs
              SET status = 'committed', output_chars = ?, chunks_total = ?,
                  fallback_chunks = ?, models_used = ?, estimated_cost_rub = ?,
                  error_message = NULL
            WHERE task_id = ?""",
        (
            output_chars,
            metrics.get("chunks_total", 0),
            metrics.get("fallback_chunks", 0),
            json.dumps(metrics.get("models_used", {}), ensure_ascii=False),
            metrics.get("estimated_cost_rub"),
            task_id,
        ),
    )
    await db.commit()


async def release(db, task_id: str, error_message: str) -> None:
    """Вернуть зарезервированные знаки и пометить задачу как released."""
    cursor = await db.execute(
        "SELECT user_id, input_chars, status FROM usage_logs WHERE task_id = ?",
        (task_id,),
    )
    log = await cursor.fetchone()
    if not log:
        return
    if log["status"] != "reserved":
        return  # уже committed/released — идемпотентно

    await db.execute(
        """UPDATE user_quotas
              SET reserved_chars = MAX(0, reserved_chars - ?), updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ?""",
        (log["input_chars"], log["user_id"]),
    )
    await db.execute(
        "UPDATE usage_logs SET status = 'released', error_message = ? WHERE task_id = ?",
        (error_message, task_id),
    )
    await db.commit()
