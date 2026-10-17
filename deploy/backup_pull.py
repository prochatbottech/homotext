# -*- coding: utf-8 -*-
"""Скачать последние серверные бэкапы в локальный каталог backups/.

Зачем: бэкап на том же диске, что и БД, не спасает от потери диска. Скрипт
утаскивает свежие архивы к себе — это и есть внесерверная копия.

    python deploy/backup_pull.py        # последние 3 архива
    python deploy/backup_pull.py 10     # последние 10
"""
import os
import sys

import paramiko
from dotenv import load_dotenv

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(os.path.join(BASE, ".env"))

HOST = os.environ.get("SSH_HOST", "")
USER = os.environ.get("SSH_USER", "root")
PASSWORD = os.environ.get("SSH_PASSWORD", "")
if not PASSWORD:
    sys.exit("SSH_PASSWORD не задан в .env (см. .env.example)")

REMOTE_DIR = "/opt/homotext/backups"
LOCAL_DIR = os.path.join(BASE, "backups")
COUNT = int(sys.argv[1]) if len(sys.argv) > 1 else 3

client = paramiko.SSHClient()
client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
client.connect(HOST, username=USER, password=PASSWORD, timeout=20, banner_timeout=20)
try:
    _, out, _ = client.exec_command(
        f"ls -1t {REMOTE_DIR}/homotext-*.tar.gz 2>/dev/null | head -{COUNT}"
    )
    files = [line.strip() for line in out.read().decode("utf-8").splitlines() if line.strip()]
    if not files:
        sys.exit("На сервере нет архивов — сначала запусти /opt/homotext/backup_db.sh")

    os.makedirs(LOCAL_DIR, exist_ok=True)
    sftp = client.open_sftp()
    try:
        for remote in files:
            name = os.path.basename(remote)
            local = os.path.join(LOCAL_DIR, name)
            if os.path.exists(local):
                print(f"уже есть: {name}")
                continue
            sftp.get(remote, local)
            print(f"скачан: {name} ({os.path.getsize(local):,} байт)".replace(",", " "))
    finally:
        sftp.close()
finally:
    client.close()
print(f"Готово. Локальные копии: {LOCAL_DIR}")
