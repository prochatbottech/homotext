#!/bin/bash
# Ежедневный бэкап HomoText: консистентный снимок SQLite + .env.
#
# Запускается из cron. Снимок делается через sqlite3.backup(), а не cp:
# копирование файла живой БД может поймать «рваное» состояние (недописанный
# WAL/журнал), а .backup отдаёт целостный снимок даже при активных записях.
#
# Архив кладётся в /opt/homotext/backups (700), сам архив — 600: внутри .env
# с секретами (bot token, ключи платёжных систем).
set -euo pipefail

APP_DIR=/opt/homotext
BACKUP_DIR="$APP_DIR/backups"
KEEP_DAYS=14
PY="$APP_DIR/venv/bin/python3"
STAMP=$(date +%Y%m%d_%H%M%S)
ARCHIVE="$BACKUP_DIR/homotext-$STAMP.tar.gz"

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

# 1. Консистентный онлайн-снимок + проверка целостности.
"$PY" - "$APP_DIR/homotext.db" "$TMP/homotext.db" <<'PY'
import sqlite3
import sys

src, dst = sys.argv[1], sys.argv[2]
source = sqlite3.connect(src)
target = sqlite3.connect(dst)
try:
    with target:
        source.backup(target)
finally:
    source.close()
    target.close()

check = sqlite3.connect(dst).execute("PRAGMA integrity_check").fetchone()[0]
if check != "ok":
    sys.exit(f"integrity_check failed: {check}")
PY

# 2. Секреты — без них восстановление неполное.
cp "$APP_DIR/.env" "$TMP/env"
chmod 600 "$TMP/env"

# 3. Архив и права.
tar -czf "$ARCHIVE" -C "$TMP" homotext.db env
chmod 600 "$ARCHIVE"

# 4. Ротация: старые архивы удаляем, свежие держим KEEP_DAYS дней.
find "$BACKUP_DIR" -name 'homotext-*.tar.gz' -type f -mtime +"$KEEP_DAYS" -delete

echo "$(date '+%F %T') backup OK: $ARCHIVE ($(du -h "$ARCHIVE" | cut -f1), храним ${KEEP_DAYS} дн.)"
