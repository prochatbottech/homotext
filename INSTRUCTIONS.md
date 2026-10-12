# 🧠 HomoText — Инструкция по запуску

## 1. Получи API-ключ YandexGPT

**YandexGPT** — бесплатный AI-движок (1000 запросов/день), который очеловечивает текст.

### Шаги:

1. Зайди на [Yandex Cloud Console](https://console.yandex.cloud/)
2. Зарегистрируйся (нужен телефон РФ) — дают **грант 4000₽** для новых аккаунтов
3. Создай **платёжный аккаунт** (привяжи карту МИР/РФ) — грант покроет использование на месяцы вперёд
4. Перейди в раздел **"YandexGPT"** → выбери модель `yandexgpt`
5. Создай **API-ключ** (Сервисные аккаунты → Создать → Роль `ai.languageModels.user`)
6. Скопируй:
   - **Folder ID** — виден в URL консоли: `https://console.yandex.cloud/folders/<вот это>`
   - **API-ключ** — покажется один раз при создании, сохрани сразу

> 💡 **Бесплатный лимит:** 1000 запросов в день. Для MVP хватит. Если закончится — YandexGPT стоит ~1.2₽ за 1000 токенов.

---

## 2. Создай Telegram-бота (BotFather)

1. Открой Telegram → найди [@BotFather](https://t.me/BotFather)
2. Отправь команду `/newbot`
3. Введи имя бота: `HomoText Humanizer`
4. Введи username: `@homotext_bot` (или любой свободный)
5. **Скопируй токен** — длинная строка вида `123456:ABC-DEF1234ghikl...`

### Настрой бота для Stars-платежей:

6. В BotFather отправь `/mybots` → выбери своего бота
7. **Bot Settings** → **Payments** → включаем
8. Выбери провайдера: **Telegram Stars**
9. В BotFather отправь `/setinline` → выбери бота → введи любой placeholder (например `Очеловечь текст...`)

---

## 3. Настрой `.env` файл

В корне проекта (`homotext/`) уже есть файл `.env`. Открой его и **замени заглушки на реальные ключи**:

```env
# YandexGPT API
YANDEX_FOLDER_ID=b1gabc123def456  ← твой Folder ID
YANDEX_API_KEY=AQVN1abc...        ← твой API-ключ

# Telegram Bot
BOT_TOKEN=123456:ABC-DEF1234ghi   ← токен от BotFather

# App (можно не менять)
FREE_LIMIT=5
PRO_PRICE_STARS=450
```

> ⚠️ Файл `.env` уже в `.gitignore` — он не попадёт в репозиторий. Никому не показывай эти ключи.

---

## 3.1 Вход через Яндекс (опционально)

Кнопка «Яндекс» на сайте не появится в рабочем виде, пока не создано приложение в Яндексе.

1. Открой [oauth.yandex.ru](https://oauth.yandex.ru/) → **Создать приложение**.
2. Платформа: **Веб-сервисы**. Redirect URI: `https://homotext.ru/auth-callback`
   (для локальной отладки добавь вторым `http://localhost:8000/auth-callback`).
3. Доступы (scope): **Логин, имя, фамилия, email** (`login:email`, `login:info`).
4. Скопируй **ClientID** и **Client secret** в `.env`:

```env
YANDEX_OAUTH_CLIENT_ID=xxxxxxxxxxxxxxxxxxxx
YANDEX_OAUTH_CLIENT_SECRET=yyyyyyyyyyyyyyyyyyyy
YANDEX_OAUTH_REDIRECT_URI=https://homotext.ru/auth-callback
```

> Пока эти переменные пустые, эндпоинты входа через Яндекс отвечают 503, а кнопка в модалке входа
> просто вернёт ошибку — регистрация по email и вход через Telegram продолжают работать.

---

## 4. Установи Python-зависимости

Открой терминал (PowerShell) в папке `homotext/` и выполни:

```powershell
python -m pip install -r requirements.txt
```

Установятся: FastAPI, uvicorn, httpx, python-dotenv, aiosqlite, python-telegram-bot.

---

## 5. Запусти бэкенд (FastAPI)

Всё ещё в папке `homotext/`:

```powershell
python -m uvicorn app:app --reload --port 8000
```

Ты увидишь:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
```

### Проверь, что API работает:

Открой **второй терминал** и выполни:

```powershell
python -c "
import httpx, asyncio
async def test():
    async with httpx.AsyncClient() as c:
        r = await c.post('http://localhost:8000/api/humanize', json={
            'text': 'In todays fast-paced business landscape, leveraging AI solutions is a game-changer for unlocking your potential.'
        })
        print(r.json())
asyncio.run(test())
"
```

Если всё настроено правильно — увидишь очеловеченный текст в ответе.

---

## 6. Запусти фронтенд (Next.js лендинг)

Открой **новый терминал** в папке `homotext/frontend/`:

```powershell
npm run dev
```

Откроется `http://localhost:3000` — лендинг с полем ввода и кнопкой «Очеловечить».

> ⚠️ Фронтенд шлёт запросы на `http://localhost:8000` (см. `frontend/.env.local`). Убедись, что бэкенд из шага 5 запущен.

---

## 7. Запусти Telegram-бота

**Третий терминал**, папка `homotext/`:

```powershell
python bot.py
```

Увидишь:
```
🤖 Telegram Bot запущен...
```

### Проверь бота:
- Открой Telegram → найди своего бота по username
- Отправь `/start` — бот поприветствует и покажет команды
- Отправь `/humanize In today's fast-paced business landscape...` — должен вернуть очеловеченный текст
- Отправь `/status` — покажет статистику (0/5 использовано)
- Отправь `/buy` — пришлёт счёт на 450 ⭐ Telegram Stars

---

## 8. Установи Chrome Extension

1. Открой Chrome → в адресной строке: `chrome://extensions`
2. Включи **«Режим разработчика»** (переключатель справа вверху)
3. Нажми **«Загрузить распакованное расширение»**
4. Выбери папку `homotext/extension/`
5. Расширение появится в панели — иконка 🧠

### Как пользоваться:
- Нажми на иконку расширения в тулбаре Chrome
- Вставь AI-текст в поле
- Нажми «Очеловечить»
- Результат можно скопировать кнопкой «Копировать»

---

## 9. Полный флоу проверки

Прогони весь путь пользователя:

| Шаг | Действие | Ожидаемый результат |
|-----|----------|-------------------|
| 1 | Открой `localhost:3000` | Лендинг с полем ввода |
| 2 | Вставь AI-текст → нажми «Очеловечить» | Показывает живой текст |
| 3 | Открой расширение Chrome | Popup с полем ввода |
| 4 | Очеловечь текст через расширение | Работает идентично лендингу |
| 5 | Telegram: `/start` | Приветствие |
| 6 | Telegram: `/humanize текст` | Очеловеченный текст |
| 7 | Telegram: `/status` | Статистика использований |
| 8 | Telegram: `/buy` | Счёт на Stars |
| 9 | Повтори humanize 5 раз (бесплатный лимит) | 6-й раз — ошибка «Лимит исчерпан» |
| 10 | Telegram: `/buy` → оплатить Stars | Статус меняется на Pro, безлимит |

---

## 10. Порты и где что висит

| Компонент | Адрес | Команда запуска |
|-----------|-------|----------------|
| FastAPI бэкенд | `http://localhost:8000` | `python -m uvicorn app:app --reload --port 8000` |
| Next.js фронтенд | `http://localhost:3000` | `npm run dev` (в папке `frontend/`) |
| Telegram Bot | В Telegram | `python bot.py` |
| API-документация | `http://localhost:8000/docs` | Автоматически (Swagger) |

---

## 🚀 Что дальше (post-MVP)

После того как всё работает локально:

1. **Деплой бэкенда** — PythonAnywhere (free) или VPS от 200₽/мес (Aeza, FirstVDS)
2. **Деплой фронтенда** — Vercel не принимает карты РФ, но можно:
   - Netlify (принимает РФ)
   - Render (free tier)
   - Тот же VPS
3. **Публикация расширения** — Chrome Web Store (единоразово $5, оплата доступна из РФ)
4. **Запуск на аудиторию** — посты в Telegram-каналы про AI, VC.ru, Habr
