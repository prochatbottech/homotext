# HomoText — AI Text Humanizer

[![Site](https://img.shields.io/badge/site-homotext.ru-black)](https://homotext.ru)
[![CI](https://github.com/prochatbottech/homotext/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/prochatbottech/homotext/actions/workflows/ci.yml)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-uvicorn-009688?logo=fastapi&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)

Сервис, который превращает текст, написанный нейросетью, в живой человеческий: убирает штампы и машинный ритм, сохраняя смысл. Доступен как сайт на четырёх языках (RU / EN / ES / PT), Telegram-бот, Chrome-расширение, VK Mini App и MCP-сервер для ИИ-ассистентов.

Сайт: **https://homotext.ru**

---

## Что умеет

| Инструмент | Что делает | Доступ |
|---|---|---|
| `humanize` | очеловечивает текст (главная функция) | бесплатно — 5 попыток, далее токены |
| `paraphrase` | перефразирует, показывает список замен и синонимы | платно (Pro) |
| `summarize` | сжимает текст до выжимки | платно (Pro) |
| `expand` | раскрывает мысль подробнее | платно (Pro) |
| `generate` | пишет текст по теме | платно (Pro) |
| `detect` | оценка «насколько это ИИ» 0–100 % + причины | платно (Pro) |
| `grammar` | исправляет грамматику и стиль списком правок | платно (Pro) |

Лимиты длины: бесплатная попытка — до 1 000 знаков, платная — до 8 000.

### Каналы

- **Сайт** (`frontend/`) — текстовая студия с MD-редактором и превью, 4 локали, SEO-лендинги (`/ai-humanizer`, `/ai-detector`, `/chatgpt-bypass`, `/undetectable-ai`, `/seo-copywriting`, `/students`, `/blog`, `/alternatives`…).
- **Telegram-бот** (`bot.py`) — те же инструменты, выбор языка и стиля, оплата Telegram Stars / ЮKassa, личный кабинет.
- **Chrome-расширение** (`extension/`) — Manifest V3: выделил текст → одно нажатие → готовый результат; архив для магазина собирается `extension/tools/package.py`.
- **VK Mini App** (`frontend/src/app/[lang]/vk-miniapp`) — вход по `vk_id` и подписи launch-параметров.
- **MCP-сервер** (`mcp/`) — 8 инструментов для Claude, Cursor, MiMoCode и других MCP-клиентов, см. [`mcp/README.md`](mcp/README.md).

### Аккаунты и оплата

- Вход: email + код, Telegram, Яндекс, Google, VK Mini App; для MCP — долгоживущий API-ключ `hk_…` (в БД хранится только хэш).
- **Pro** — доступ на 30 дней и 100 000 токенов за 490 ₽ (разовый платёж, без автопродления).
- **Доппакеты токенов** (`pack_s` / `pack_m` / `pack_l`) продаются только при активном Pro; остаток токенов расходуется тоже только при активном доступе.
- Платежи: ЮKassa (RU, с чеком по 54-ФЗ), Robokassa (международные разовые платежи в USD для EN/ES/PT), Telegram Stars (бот).
- Партнёрская программа: 2 уровня комиссии, кабинет `/partner`, админка `/admin`.

### Защита от абуза

- Дневной потолок бесплатного тира в токенах (`DAILY_FREE_TOKEN_BUDGET`, по умолчанию 2 000 000) — бесплатные попытки ставятся на паузу, платные работают.
- Бесплатные попытки только у аккаунтов с привязкой Telegram/Яндекса (`FREE_TIER_REQUIRES_SOCIAL`).
- Фильтр одноразовых почт при регистрации (`lib/disposable_email.py`).
- `limit_req` в nginx: 60 r/m на `/api/`, 5 r/m на `/api/register` (`deploy/nginx-limits.conf`).
- Алерты владельцу в Telegram о сбоях оплаты, 5xx, падениях вебхуков и исчерпании дневного бюджета (`lib/alerts.py`, окно подавления повторов 15 минут).

---

## Стек

| Слой | Технологии |
|---|---|
| Бэкенд | Python 3.12, FastAPI, uvicorn, aiosqlite (SQLite), httpx |
| ИИ | DeepSeek API (`deepseek-v4-pro`), модуль `lib/yandexgpt.py` (историческое имя) + анти-AI-слой `lib/ai_signals.py`, `lib/humantext_rules.py` |
| Бот | python-telegram-bot 22.8, i18n `lib/i18n.py` (ru/en/es/pt) |
| Фронтенд | Next.js 16 (static export), React 19, TypeScript 5, Tailwind CSS 4, react-markdown, next-mdx-remote |
| Платежи | yookassa 3.11, Robokassa (собственный клиент), Telegram Stars |
| Расширение | Chrome Manifest V3, vanilla JS |
| MCP | FastMCP + httpx |
| Инфраструктура | VPS (FirstVDS), nginx, systemd (`homotext-api`, `homotext-bot`), cron автоплатежей |
| Тесты | pytest + pytest-asyncio, GitHub Actions CI |

---

## Структура репозитория

```
app.py                  FastAPI-монолит: API сайта, админка, вебхуки, раздача SPA
bot.py                  Telegram-бот
recurring.py            крон продления подписок (сейчас выключен: рекуррент не используется)
lib/
  config.py             константы и паки (цены, лимиты, токены)
  database.py           схема SQLite и миграции
  core.py               сервисный слой: attempt_kind, run_tool_for_user, credit_tokens…
  yandexgpt.py          вызовы LLM: стили, промпты, инструменты студии
  ai_signals.py         оценка «машинности» текста и blend с детектором
  humantext_rules.py    валидатор и корректирующий проход по правилам живого текста
  orders.py             резерв заказов, идемпотентность оплаты
  yookassa_client.py    ЮKassa: создание платежа, чек, вебхук
  robokassa_client.py   Robokassa: подпись, ResultURL
  auth.py users.py      сессии, API-ключи, аккаунты, рефералы
  i18n.py               строки бота на 4 языках
  alerts.py             алерты владельцу в Telegram
frontend/               Next.js: src/app/[lang]/… (4 локали), компоненты, локали i18n, public/
extension/              Chrome-расширение MV3 (+ tools/ для сборки ассетов)
mcp/                    MCP-сервер (stdio), см. mcp/README.md
tests/                  pytest: core, auth, i18n, alerts, orders, yookassa, vk, ai_signals…
deploy/                 скрипты выкладки на VPS (paramiko), nginx-конфиги, systemd-юниты
scripts/                eval анти-AI-слоя (eval_ai_evasion.py), IndexNow-пингер
docs/                   STYLOMETRY-INTEGRATION.md — интеграция стилометрии
ROADMAP.md              план развития и статусы
INSTRUCTIONS.md         пошаговая инструкция запуска (API-ключи, бот, .env)
```

---

## Быстрый старт

### Бэкенд

```bash
python -m venv .venv
.venv\Scripts\activate            # Windows
# source .venv/bin/activate       # Linux/macOS

pip install -r requirements.txt -r requirements-dev.txt
cp .env.example .env              # минимум: DEEPSEEK_API_KEY; BOT_TOKEN — если нужен бот
uvicorn app:app --reload --port 8000
```

Все переменные окружения с пояснениями — в [`.env.example`](.env.example): ИИ, Telegram, платежи (ЮKassa, Robokassa), OAuth (Яндекс, Google), алерты, лимиты.

### Бот

```bash
python bot.py
```

### Фронтенд

```bash
cd frontend
npm ci
npm run dev      # http://localhost:3000
npm run build    # статический экспорт в frontend/out
```

### Расширение

`extension/` загружается в Chrome как распакованное (`chrome://extensions` → «Загрузить распакованное»), сборка архива — `extension/tools/package.py`.

---

## Тесты и CI

```bash
python -m pytest -q              # 148 passed, 1 skipped (skip: нет пакета yookassa локально)
cd frontend && npx tsc --noEmit && npm run build
```

CI — `.github/workflows/ci.yml`: на push в `master`/`main` и на pull request поднимается Ubuntu + Python 3.12 и гоняется `pytest`.

---

## Деплой

- Бэкенд: `python deploy/deploy_backend_full.py` — гоняет тесты как гейт, копирует `app.py`/`lib/`/`bot.py` по SSH, компилирует, перезапускает `homotext-api` и `homotext-bot` (systemd), проверяет живые эндпоинты.
- Фронтенд: `python deploy/deploy_frontend.py` — собирает статический экспорт, выкладывает в `/opt/homotext/frontend.new`, переключает симлинк, проверяет коды ответов и редиректы.
- nginx: `deploy/nginx-homotext.conf` (таймауты `/api/` 300 с) + `deploy/nginx-limits.conf` (`/etc/nginx/conf.d/`).
- Резервные копии: `deploy/backup_server.py` (БД + `.env`).

---

## Документы

- [`ROADMAP.md`](ROADMAP.md) — что сделано и что дальше.
- [`INSTRUCTIONS.md`](INSTRUCTIONS.md) — инструкция запуска с нуля.
- [`mcp/README.md`](mcp/README.md) — MCP-сервер и подключение к ИИ-ассистентам.
- [`docs/STYLOMETRY-INTEGRATION.md`](docs/STYLOMETRY-INTEGRATION.md) — стилометрический слой.

---

## Реквизиты

Исполнитель — ИП Попов Святослав Андреевич (ИНН 263517678105, ОГРНИП 326265100191672). Условия оказания услуг, политика конфиденциальности и реквизиты — на сайте: [/ru/oferta](https://homotext.ru/ru/oferta), [/ru/privacy](https://homotext.ru/ru/privacy), [/ru/requisites](https://homotext.ru/ru/requisites).
