#!/bin/bash
# HomoText - установка сервера. Запускать на VPS (Ubuntu 22.04) от root.
set -e

echo "=== 1. Обновление системы ==="
apt update -y && apt upgrade -y

echo "=== 2. Установка пакетов ==="
apt install -y python3 python3-pip python3-venv nginx certbot python3-certbot-nginx

echo "=== 3. Создание директории проекта ==="
mkdir -p /opt/homotext

echo "=== 4. Проверка файлов ==="
if [ ! -f /opt/homotext/app.py ]; then
  echo "ОШИБКА: файлы проекта не найдены в /opt/homotext"
  echo "Сначала загрузи их командой deploy.ps1 с локального компьютера."
  exit 1
fi

echo "=== 5. Python-окружение ==="
cd /opt/homotext
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt

echo "=== 6. Сервис API (uvicorn) ==="
cat > /etc/systemd/system/homotext-api.service << 'EOF'
[Unit]
Description=HomoText API (FastAPI)
After=network.target

[Service]
WorkingDirectory=/opt/homotext
ExecStart=/opt/homotext/venv/bin/uvicorn app:app --host 127.0.0.1 --port 8000
Restart=always
RestartSec=5
Environment=PYTHONUNBUFFERED=1

[Install]
WantedBy=multi-user.target
EOF

echo "=== 7. Сервис бота (Telegram) ==="
cat > /etc/systemd/system/homotext-bot.service << 'EOF'
[Unit]
Description=HomoText Telegram Bot
After=network.target

[Service]
WorkingDirectory=/opt/homotext
ExecStart=/opt/homotext/venv/bin/python /opt/homotext/bot.py
Restart=always
RestartSec=10
Environment=PYTHONUNBUFFERED=1

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable homotext-api homotext-bot
systemctl start homotext-api

echo "=== 8. Nginx ==="
# Маршрутизация локалей: русская ветка без префикса (/privacy -> /ru/privacy.html),
# остальные с префиксом (/en, /en/privacy). index.html в сборке НЕТ.
# Канонический вариант с SSL-блоком — deploy/nginx-homotext.conf;
# при правке маршрутов меняй оба места.
cat > /etc/nginx/sites-available/homotext << 'EOF'
server {
    server_name homotext.ru www.homotext.ru;
    root /opt/homotext/frontend;
    index index.html;
    client_max_body_size 3m;

    location /_next/static/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /uploads/ {
        alias /opt/homotext/uploads/;
        expires 30d;
    }

    location = / {
        if ($cookie_lang ~ ^(en|es|pt)$) {
            return 302 /$cookie_lang;
        }
        try_files /ru.html =404;
    }

    location / {
        rewrite ^/(.*)/$ /$1 permanent;
        try_files $uri $uri.html $uri/index.html /ru$uri.html /ru$uri/index.html =404;
    }

    location ~ ^/ru$ { return 301 /; }
    location ~ ^/ru/(.*)$ { return 301 /$1; }

    error_page 404 /404.html;
    location = /404.html { internal; }

    listen 80;
}
EOF

ln -sf /etc/nginx/sites-available/homotext /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

echo "=== 9. SSL-сертификат (Let's Encrypt) ==="
certbot --nginx -d homotext.ru -d www.homotext.ru --non-interactive --agree-tos -m admin@homotext.ru --redirect || echo "SSL не удался (домен ещё не привязан?). Запусти позже: certbot --nginx"

echo ""
echo "=== ГОТОВО ==="
echo "API:  http://homotext.ru/api/humanize"
echo "Сайт: http://homotext.ru"
echo ""
echo "Проверка статуса:"
echo "  systemctl status homotext-api"
echo "  systemctl status homotext-bot"
