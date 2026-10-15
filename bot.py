import asyncio
import html
import io
import logging
import time

from telegram import (
    Update,
    BotCommand,
    ReplyKeyboardMarkup,
    KeyboardButton,
    InlineKeyboardButton,
    InlineKeyboardMarkup,
    WebAppInfo,
    MenuButtonWebApp,
)
from telegram.ext import (
    Application,
    CommandHandler,
    MessageHandler,
    CallbackQueryHandler,
    filters,
    ContextTypes,
)
from telegram.constants import ParseMode
from telegram.request import BaseRequest, HTTPXRequest
from telegram.error import NetworkError
from lib.yandexgpt import STYLES
from lib.core import (
    resolve_user_by_platform,
    get_usage,
    get_balance,
    humanize_for_user,
    LimitExceeded,
    TextTooLong,
)
from lib.database import get_db, init_db
from lib.config import (
    BOT_TOKEN,
    FREE_LIMIT,
    PAID_TEXT_LIMIT,
    PRO_PRICE_RUB,
    PROXY_URLS,
    ALL_PACKS,
    SUBSCRIPTION_PACKS,
)
from lib.users import get_referred_by
from lib.yookassa_client import create_payment
from lib.orders import reserve_order, mark_order_created

if not BOT_TOKEN:
    raise RuntimeError("BOT_TOKEN is not set. Copy .env.example to .env and fill in your credentials.")

PRO_TOKENS = SUBSCRIPTION_PACKS["pro"]["tokens"]

MINIAPP_URL = "https://homotext.ru/miniapp"


class RotatingRequest(BaseRequest):
    """Перебирает список прокси: при сетевой ошибке переходит к следующему."""

    def __init__(self, proxies: list[str]):
        super().__init__()
        self._requests = [
            HTTPXRequest(proxy=p, connect_timeout=30, read_timeout=40) for p in proxies
        ]

    @property
    def read_timeout(self) -> float | None:
        return 40.0

    async def initialize(self) -> None:
        for r in self._requests:
            await r.initialize()

    async def shutdown(self) -> None:
        for r in self._requests:
            await r.shutdown()

    async def do_request(self, *args, **kwargs):
        last: Exception | None = None
        for r in self._requests:
            try:
                return await r.do_request(*args, **kwargs)
            except NetworkError as e:
                last = e
        raise last


async def resolve_user(db, update: Update) -> str:
    tg = update.effective_user
    return await resolve_user_by_platform(
        db, "telegram", str(tg.id), tg.username or "", tg.first_name or ""
    )


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle /start — register user and show welcome."""
    first_name = html.escape(update.effective_user.first_name or "")
    db = await get_db()
    try:
        await resolve_user(db, update)
    finally:
        await db.close()

    keyboard = ReplyKeyboardMarkup(
        [
            [KeyboardButton("🔄 Очеловечить"), KeyboardButton("📊 Статус")],
            [KeyboardButton("💎 Купить токены"), KeyboardButton("🔑 Войти в аккаунт")],
            [KeyboardButton("📱 Приложение", web_app=WebAppInfo(url=MINIAPP_URL))],
            [KeyboardButton("ℹ️ Помощь")],
        ],
        resize_keyboard=True,
        input_field_placeholder="Вставь текст или выбери команду",
    )

    welcome = (
        f"👋 Привет, {first_name}!\n\n"
        f"Я <b>HomoText</b> — AI Text Humanizer.\n"
        f"Отправь мне ChatGPT-текст, и я превращу его в живой человеческий.\n\n"
        f"🎁 <b>{FREE_LIMIT} бесплатных попыток</b>.\n"
        f"💎 <b>Пакет Pro</b> — {PRO_TOKENS:,} токенов за {SUBSCRIPTION_PACKS['pro']['price']}₽ (оплата картой).\n\n"
        f"🚀 Весь сайт — во встроенном приложении: жми кнопку «📱 Приложение».\n\n"
        f"👇 Жми на кнопки внизу или используй меню команд (кнопка «/»).\n\n"
        f"Команды:\n"
        f"/humanize <i>текст</i> — очеловечить текст\n"
        f"/tone <i>инструкция</i> — своя инструкция к стилю\n"
        f"/status — статистика и баланс токенов\n"
        f"/buy — купить пакет токенов\n"
        f"/help — помощь"
    )
    await update.message.reply_text(welcome, parse_mode=ParseMode.HTML, reply_markup=keyboard)


async def help_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Показать справку по командам."""
    text = (
        "ℹ️ <b>HomoText — как пользоваться</b>\n\n"
        "Просто отправь мне AI-текст — я его очеловечу.\n\n"
        "<b>Команды:</b>\n"
        "/humanize <i>текст</i> — очеловечить текст\n"
        "/tone <i>инструкция</i> — своя инструкция к стилю\n"
        "/status — статистика и баланс токенов\n"
        "/buy — купить пакет токенов (картой)\n"
        "/login — войти в аккаунт сайта\n"
        "/help — эта справка\n\n"
        "🎁 Первые 5 текстов — бесплатно.\n"
        "💎 Дальше — токены: купи пакет через /buy (оплата картой ЮKassa).\n\n"
        "🌐 Сайт: https://homotext.ru\n"
        "🤝 Партнёрская программа: https://homotext.ru/partner"
    )
    await update.message.reply_text(text, parse_mode=ParseMode.HTML)


async def login_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Направить на вход в Mini App (email+пароль и объединение аккаунтов там)."""
    await update.message.reply_text(
        "🔑 Вход теперь в приложении.\n\n"
        "Нажми кнопку ниже и войди по email+паролю — баланс сайта и бота объединится в один аккаунт.",
        parse_mode=ParseMode.HTML,
        reply_markup=InlineKeyboardMarkup(
            [[InlineKeyboardButton("🔑 Войти в приложение", web_app=WebAppInfo(url=MINIAPP_URL))]]
        ),
    )


async def tone_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Задать или очистить свободную инструкцию к очеловечиванию."""
    instruction = " ".join(context.args).strip() if context.args else ""
    if instruction:
        context.user_data["tone"] = instruction
        await update.message.reply_text(
            "🎯 <b>Инструкция сохранена:</b>\n"
            f"<i>{html.escape(instruction)}</i>\n\n"
            "Она будет применяться к каждому очеловечиванию поверх выбранного стиля.\n"
            "Отправь <code>/tone</code> без текста, чтобы убрать её.",
            parse_mode=ParseMode.HTML,
        )
    else:
        context.user_data.pop("tone", None)
        await update.message.reply_text(
            "ℹ️ <b>Своя инструкция</b>\n\n"
            "Задай её командой: <code>/tone сделай суше и без канцелярита</code>\n"
            "Она дополнит выбранный стиль. Сейчас инструкция не задана.",
            parse_mode=ParseMode.HTML,
        )


async def status(update: Update, context: ContextTypes.DEFAULT_TYPE):
    db = await get_db()
    try:
        user_id = await resolve_user(db, update)
        used = await get_usage(db, user_id)
        balance = await get_balance(db, user_id)

        if balance > 0:
            msg = (
                f"📊 Очеловечено: {used}\n"
                f"💎 Баланс токенов: <b>{balance:,}</b>\n"
                f"При исчерпании — /buy"
            )
        elif used < FREE_LIMIT:
            msg = (
                f"📊 Очеловечено: {used}/{FREE_LIMIT} (бесплатно)\n"
                f"🎁 Осталось бесплатных: {FREE_LIMIT - used}\n"
                f"💎 /buy — {PRO_TOKENS:,} токенов за {PRO_PRICE_RUB} ₽"
            )
        else:
            msg = (
                f"📊 Очеловечено: {used}\n"
                f"🔒 Бесплатный лимит исчерпан, токенов нет.\n"
                f"💎 /buy — {PRO_TOKENS:,} токенов за {PRO_PRICE_RUB} ₽"
            )
        await update.message.reply_text(msg, parse_mode=ParseMode.HTML)
    finally:
        await db.close()


async def humanize_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle /humanize command."""
    text = " ".join(context.args) if context.args else ""

    if not text:
        await update.message.reply_text(
            "ℹ️ Использование: <code>/humanize твой текст здесь</code>\n\n"
            "Или просто отправь текст сообщением — я сам пойму.",
            parse_mode=ParseMode.HTML,
        )
        return

    await ask_style(update, context, text)


def style_keyboard() -> InlineKeyboardMarkup:
    """2×2 сетка стилей очеловечивания."""
    buttons = [
        InlineKeyboardButton(
            f"{cfg['emoji']} {cfg['label']}", callback_data=f"hstyle:{key}"
        )
        for key, cfg in STYLES.items()
    ]
    rows = [buttons[i : i + 2] for i in range(0, len(buttons), 2)]
    return InlineKeyboardMarkup(rows)


async def ask_style(update: Update, context: ContextTypes.DEFAULT_TYPE, text: str):
    """Сохранить текст и попросить выбрать стиль."""
    context.user_data["pending_text"] = text
    await update.message.reply_text(
        "🎭 <b>Выбери стиль очеловечивания:</b>",
        parse_mode=ParseMode.HTML,
        reply_markup=style_keyboard(),
    )


async def style_callback(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Пользователь выбрал стиль — запускаем очеловечивание pending-текста."""
    query = update.callback_query
    await query.answer()
    style = query.data.split(":", 1)[1] if ":" in (query.data or "") else ""
    if style not in STYLES:
        await query.edit_message_text("❌ Неизвестный стиль.")
        return

    text = context.user_data.get("pending_text")
    if not text:
        await query.edit_message_text(
            "😕 Текст потерялся (возможно, бот перезапускался).\n"
            "Отправь текст заново — я снова предложу выбрать стиль."
        )
        return

    context.user_data.pop("pending_text", None)
    await process_humanize(
        update, context, text, style, progress_label=STYLES[style]["label"]
    )


async def handle_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Humanize any text message (или обработать кнопку)."""
    text = update.message.text

    if text == "🔄 Очеловечить":
        await update.message.reply_text(
            "Отправь мне текст, который нужно очеловечить — просто вставь его сообщением. 🙂"
        )
        return
    if text == "📊 Статус":
        await status(update, context)
        return
    if text == "💎 Купить токены":
        await buy(update, context)
        return
    if text == "ℹ️ Помощь":
        await help_cmd(update, context)
        return
    if text == "🔑 Войти в аккаунт":
        await login_cmd(update, context)
        return

    if len(text) < 10:
        await update.message.reply_text(
            "⚠️ Текст слишком короткий. Нужно хотя бы 10 символов."
        )
        return

    await ask_style(update, context, text)


async def process_humanize(
    update: Update,
    context: ContextTypes.DEFAULT_TYPE,
    text: str,
    style: str,
    progress_label: str | None = None,
):
    """Check limits/balance, humanize, log usage, deduct tokens, reply."""
    chat_id = update.effective_chat.id
    # Простой cooldown: не даём заваливать бот запросами чаще раза в 5 секунд.
    now = time.time()
    if now - context.user_data.get("last_humanize_ts", 0) < 5:
        await context.bot.send_message(chat_id, "⏳ Не так быстро — попробуй через пару секунд.")
        return
    context.user_data["last_humanize_ts"] = now
    progress = f"{STYLES[style]['emoji']} {progress_label}: ⏳ Очеловечиваю..." if progress_label else "⏳ Очеловечиваю..."
    db = await get_db()
    try:
        user_id = await resolve_user(db, update)

        msg = await context.bot.send_message(chat_id, progress)
        try:
            result = await humanize_for_user(
                db, user_id, text, style, context.user_data.get("tone")
            )
        except LimitExceeded:
            await msg.delete()
            await context.bot.send_message(
                chat_id,
                f"🔒 Бесплатный лимит исчерпан ({FREE_LIMIT}/{FREE_LIMIT}), токенов нет.\n"
                f"💎 Купи пакет токенов — /buy",
            )
            return
        except TextTooLong as e:
            await msg.delete()
            hint = (
                f"Бесплатная попытка — до {e.limit} знаков. На тарифе — до {PAID_TEXT_LIMIT}."
                if e.free
                else f"За одну обработку — не больше {e.limit} знаков."
            )
            await context.bot.send_message(chat_id, f"⚠️ В тексте {e.length} знаков. {hint}")
            return

        await db.commit()

        style_label = result.get("style_label")
        plain_tail = ""
        if result["tokens_balance"] is not None:
            plain_tail = f"\n\n💎 Баланс токенов: {result['tokens_balance']:,}"
        elif result["free_remaining"] is not None:
            plain_tail = f"\n\n🎁 Осталось бесплатных: {result['free_remaining']}"

        # Telegram ограничивает сообщение ~4096 символами — длинный ответ слать файлом.
        if len(result["humanized"]) + len(plain_tail) > 4000:
            await msg.delete()
            caption = f"🎭 Стиль: {style_label}" if style_label else "🎭 Готово"
            await context.bot.send_document(
                chat_id,
                document=io.BytesIO(result["humanized"].encode("utf-8")),
                filename="homotext.txt",
                caption=caption + plain_tail,
            )
            return

        head = f"🎭 Стиль: <b>{html.escape(style_label or '')}</b>\n\n" if style_label else ""
        response = head + result["humanized"] + plain_tail
        try:
            await msg.edit_text(response, parse_mode=ParseMode.HTML)
        except Exception:
            # в тексте могут быть символы, ломающие HTML-разметку — шлём без неё
            await msg.edit_text(result["humanized"] + plain_tail)

    except Exception:
        logging.exception("Ошибка при очеловечивании")
        await context.bot.send_message(chat_id, "❌ Не удалось обработать текст. Попробуй ещё раз.")
    finally:
        await db.close()


async def buy(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Список пакетов — оплата картой (ЮKassa)."""
    buttons = [
        [
            InlineKeyboardButton(
                f"{pack['name']} — {pack['price']}₽ · {pack['tokens']:,} токенов",
                callback_data=f"buy:{pack_id}",
            )
        ]
        for pack_id, pack in ALL_PACKS.items()
    ]
    await update.message.reply_text(
        "💳 <b>Выбери пакет</b> — оплата картой (МИР, Visa, Mastercard, СБП):",
        parse_mode=ParseMode.HTML,
        reply_markup=InlineKeyboardMarkup(buttons),
    )


async def buy_callback(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Создать платёж ЮKassa для выбранного пакета и выдать ссылку."""
    query = update.callback_query
    await query.answer()

    pack_id = query.data.split(":", 1)[1] if ":" in (query.data or "") else ""
    if pack_id not in ALL_PACKS:
        await query.edit_message_text("❌ Неизвестный пакет.")
        return

    pack = ALL_PACKS[pack_id]

    db = await get_db()
    try:
        user_id = await resolve_user(db, update)
        referred_by = await get_referred_by(db, user_id)

        # скидка −20% на доппакеты (не на подписку) для реферальных пользователей
        discounted = bool(referred_by) and pack_id not in SUBSCRIPTION_PACKS
        price = round(pack["price"] * 0.8) if discounted else pack["price"]

        # Заказ резервируем до обращения к ЮKassa, чтобы повторное нажатие
        # не создало второе списание. После оплаты возвращаемся на страницу статуса.
        return_url = f"https://homotext.ru/pay?pack={pack_id}&paid=1"
        order_id, state, _, existing_url = await reserve_order(
            db, user_id, pack_id, price, discounted, return_url
        )
    finally:
        await db.close()

    try:
        if state == "reuse" and existing_url:
            url = existing_url
        else:
            result = await asyncio.to_thread(
                create_payment,
                user_id,
                return_url,
                pack_id,
                discounted,
                None,
                order_id,
            )
            url = result["payment_url"]
            db = await get_db()
            try:
                await mark_order_created(db, order_id, result["payment_id"], url)
            finally:
                await db.close()

        label = f"{pack['name']} — {price}₽ ({pack['tokens']:,} токенов)"
        if discounted:
            label += " · −20%"
        await query.edit_message_text(
            f"💳 <b>{label}</b>\n\n"
            f"Нажми кнопку ниже, чтобы оплатить картой. После оплаты токены зачислятся автоматически.",
            parse_mode=ParseMode.HTML,
            reply_markup=InlineKeyboardMarkup(
                [[InlineKeyboardButton("💳 Оплатить", url=url)]]
            ),
        )
    except Exception:
        logging.exception("Не удалось создать платёж")
        await query.edit_message_text("❌ Не удалось создать платёж. Попробуй ещё раз.")


async def post_init(app: Application):
    """Установить меню команд (кнопка «/») и кнопку мини-аппа внутри цикла бота."""
    await app.bot.set_my_commands(
        [
            BotCommand("start", "👋 Начать"),
            BotCommand("humanize", "🔄 Очеловечить текст"),
            BotCommand("tone", "🎯 Своя инструкция"),
            BotCommand("status", "📊 Статус и баланс"),
            BotCommand("buy", "💳 Купить токены (картой)"),
            BotCommand("login", "🔑 Войти в аккаунт"),
            BotCommand("help", "ℹ️ Помощь"),
        ]
    )
    # кнопка меню (гамбургер) открывает мини-апп во всех чатах с ботом
    await app.bot.set_chat_menu_button(
        menu_button=MenuButtonWebApp(text="📱 Приложение", web_app=WebAppInfo(url=MINIAPP_URL))
    )


async def error_handler(update: object, context: ContextTypes.DEFAULT_TYPE):
    """Логировать необработанные исключения, а не терять их молча."""
    logging.getLogger(__name__).error(
        "Необработанная ошибка при update %s", update, exc_info=context.error
    )


def main():
    asyncio.run(init_db())

    # Таймауты get_updates_* нельзя задавать вместе с get_updates_request
    # (PTB бросает RuntimeError) — connect=30/read=40 зашиты внутри RotatingRequest.
    builder = Application.builder().token(BOT_TOKEN)
    if PROXY_URLS:
        print(f"Использую прокси: {PROXY_URLS}")
        # ВАЖНО: getUpdates (long-polling) использует ОТДЕЛЬНЫЙ get_updates_request —
        # без этого прокси до него не доходит и бот «глухой» (TimedOut без логов).
        builder = (
            builder.request(RotatingRequest(PROXY_URLS))
            .get_updates_request(RotatingRequest(PROXY_URLS))
        )

    app = builder.build()

    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("help", help_cmd))
    app.add_handler(CommandHandler("login", login_cmd))
    app.add_handler(CommandHandler("status", status))
    app.add_handler(CommandHandler("humanize", humanize_cmd))
    app.add_handler(CommandHandler("tone", tone_cmd))
    app.add_handler(CommandHandler("buy", buy))
    app.add_handler(CallbackQueryHandler(buy_callback, pattern="^buy:"))
    app.add_handler(CallbackQueryHandler(style_callback, pattern="^hstyle:"))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, handle_message))
    app.add_error_handler(error_handler)

    app.post_init = post_init

    print("🤖 Telegram Bot запущен...")
    app.run_polling()


if __name__ == "__main__":
    main()
