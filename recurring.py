"""Ежедневный скрипт автоплатежей. Запускать через cron: 0 9 * * * cd /opt/homotext && venv/bin/python recurring.py"""
import asyncio
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from lib.database import init_db
from lib.yookassa_client import charge_recurring_subscriptions


async def main():
    await init_db()
    results = await charge_recurring_subscriptions()

    if not results:
        print("Нет подписок для продления.")
        return

    for r in results:
        if r["status"] == "charged":
            print(f"✅ {r['user_id'][:8]}... — списано, токены начислены ({r['payment_id']})")
        else:
            print(f"❌ {r['user_id'][:8]}... — ошибка: {r.get('error', 'unknown')}")


if __name__ == "__main__":
    asyncio.run(main())
