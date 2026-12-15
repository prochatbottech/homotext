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
    TypeHandler,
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
    has_active_subscription,
    LimitExceeded,
    FreeTierPaused,
    SocialLoginRequired,
    SubscriptionRequired,
    TextTooLong,
)
from lib.database import get_db, init_db
from lib.i18n import t, LANGS, DEFAULT_LANG, LANG_LABELS
from lib.config import (
    BOT_TOKEN,
    FREE_LIMIT,
    PAID_TEXT_LIMIT,
    PRO_PRICE_RUB,
    PROXY_URLS,
    ALL_PACKS,
    SUBSCRIPTION_PACKS,
    TOKEN_PACKS,
)
from lib.users import apply_ref_source, get_referred_by
from lib.yookassa_client import create_payment
from lib.orders import reserve_order, mark_order_created
from lib.alerts import alert_error

if not BOT_TOKEN:
    raise RuntimeError("BOT_TOKEN is not set. Copy .env.example to .env and fill in your credentials.")

PRO_TOKENS = SUBSCRIPTION_PACKS["pro"]["tokens"]

MINIAPP_URL = "https://homotext.ru/miniapp"

# Эмодзи-префиксы кнопок одинаковы во всех языках — по ним и распознаём нажатие,
# поэтому текст кнопки можно переводить, не ломая обработку.
BUTTON_EMOJI = {
    "humanize": "🔄",
    "status": "📊",
    "buy": "💎",
    "login": "🔑",
    "app": "📱",
    "lang": "🌐",
    "help": "ℹ️",
}
COMMAND_NAMES = ("start", "humanize", "tone", "status", "buy", "login", "lang", "help")


def button_label(action: str, lang: str) -> str:
    return f"{BUTTON_EMOJI[action]} {t(lang, f'btn.{action}')}"


def button_action(text: str) -> str | None:
    """Какая кнопка нажата (по любой локали) или None, если это обычный текст."""
    if not text:
        return None
    for action in BUTTON_EMOJI:
        for lang in LANGS:
            if text == button_label(action, lang):
                return action
    return None


class RotatingRequest(BaseRequest):
    """Перебирает каналы: сначала прямой, затем прокси по списку.

    Прямой канал первым — потому что api.telegram.org стал доступен с сервера
    напрямую (адрес закреплён в /etc/hosts: DNS отдавал заблокированный IP).
    Прокси остаются резервом: если закреплённый IP перестанет отвечать, бот
    уйдёт на них, а не встанет.
    """

    def __init__(self, proxies: list[str]):
        super().__init__()
        self._requests = [
            HTTPXRequest(proxy=None, connect_timeout=30, read_timeout=40),
            *[HTTPXRequest(proxy=p, connect_timeout=30, read_timeout=40) for p in proxies],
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


async def stored_lang(db, user_id: str) -> str | None:
    """Сохранённый язык пользователя или None, если он ещё не выбирал."""
    cursor = await db.execute("SELECT lang FROM users WHERE id = ?", (user_id,))
    row = await cursor.fetchone()
    value = (row["lang"] if row else "") or ""
    return value if value in LANGS else None


async def user_lang(db, user_id: str) -> str:
    return await stored_lang(db, user_id) or DEFAULT_LANG


async def lang_of(update: Update) -> str:
    """Язык пользователя (создаёт запись при первом обращении)."""
    db = await get_db()
    try:
        return await user_lang(db, await resolve_user(db, update))
    finally:
        await db.close()


async def set_user_lang(db, user_id: str, lang: str) -> None:
    await db.execute("UPDATE users SET lang = ? WHERE id = ?", (lang, user_id))
    await db.commit()


async def get_tone(db, user_id: str) -> str | None:
    cursor = await db.execute("SELECT tone FROM users WHERE id = ?", (user_id,))
    row = await cursor.fetchone()
    value = (row["tone"] if row else "") or ""
    return value or None


async def set_tone(db, user_id: str, tone: str | None) -> None:
    await db.execute("UPDATE users SET tone = ? WHERE id = ?", (tone or None, user_id))
    await db.commit()


def main_keyboard(lang: str) -> ReplyKeyboardMarkup:
    return ReplyKeyboardMarkup(
        [
            [KeyboardButton(button_label("humanize", lang)), KeyboardButton(button_label("status", lang))],
            [KeyboardButton(button_label("buy", lang)), KeyboardButton(button_label("login", lang))],
            [KeyboardButton(button_label("app", lang), web_app=WebAppInfo(url=MINIAPP_URL))],
            [KeyboardButton(button_label("lang", lang)), KeyboardButton(button_label("help", lang))],
        ],
        resize_keyboard=True,
        input_field_placeholder=t(lang, "input.placeholder"),
    )


def lang_keyboard() -> InlineKeyboardMarkup:
    """Селектор языка: 2×2, подписи — на самом языке."""
    codes = list(LANGS)
    buttons = [
        InlineKeyboardButton(LANG_LABELS[code], callback_data=f"lang:{code}") for code in codes
    ]
    rows = [buttons[i : i + 2] for i in range(0, len(buttons), 2)]
    return InlineKeyboardMarkup(rows)


def style_keyboard(lang: str) -> InlineKeyboardMarkup:
    """2×2 сетка стилей очеловечивания (подписи локализованы)."""
    buttons = [
        InlineKeyboardButton(
            f"{cfg['emoji']} {t(lang, f'style.{key}')}", callback_data=f"hstyle:{key}"
        )
        for key, cfg in STYLES.items()
    ]
    rows = [buttons[i : i + 2] for i in range(0, len(buttons), 2)]
    return InlineKeyboardMarkup(rows)


async def send_welcome(context: ContextTypes.DEFAULT_TYPE, chat_id: int, first_name: str, lang: str):
    text = t(
        lang,
        "start.welcome",
        name=html.escape(first_name or ""),
        free=FREE_LIMIT,
        tokens=f"{PRO_TOKENS:,}",
        price=PRO_PRICE_RUB,
    )
    await context.bot.send_message(
        chat_id, text, parse_mode=ParseMode.HTML, reply_markup=main_keyboard(lang)
    )


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Первый вход — выбор языка; дальше приветствие на выбранном языке.

    Диплинк `?start=src_*` пишет источник органической атрибуции.
    """
    db = await get_db()
    try:
        user_id = await resolve_user(db, update)
        payload = context.args[0].strip().lower() if context.args else ""
        await apply_ref_source(db, user_id, payload)
        lang = await stored_lang(db, user_id)
    finally:
        await db.close()

    if not lang:
        await update.message.reply_text(
            t(DEFAULT_LANG, "lang.choose"),
            parse_mode=ParseMode.HTML,
            reply_markup=lang_keyboard(),
        )
        return

    await send_welcome(context, update.effective_chat.id, update.effective_user.first_name or "", lang)


async def on_any_update(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Отмечает активность в боте: last_bot_seen и статус «подписан»."""
    tg = update.effective_user
    if not tg or not tg.id:
        return
    db = await get_db()
    try:
        user_id = await resolve_user(db, update)
        await db.execute(
            "UPDATE users SET last_bot_seen = CURRENT_TIMESTAMP, bot_status = 'active' WHERE id = ?",
            (user_id,),
        )
        await db.commit()
    except Exception:
        pass
    finally:
        await db.close()


async def lang_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Показать селектор языка (смена в «настройках»)."""
    await update.message.reply_text(
        t(DEFAULT_LANG, "lang.choose"),
        parse_mode=ParseMode.HTML,
        reply_markup=lang_keyboard(),
    )


async def lang_callback(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Пользователь выбрал язык — сохраняем и показываем приветствие на нём."""
    query = update.callback_query
    await query.answer()
    code = query.data.split(":", 1)[1] if ":" in (query.data or "") else ""
    if code not in LANGS:
        await query.edit_message_text(t(DEFAULT_LANG, "style.unknown"))
        return

    db = await get_db()
    try:
        user_id = await resolve_user(db, update)
        await set_user_lang(db, user_id, code)
    finally:
        await db.close()

    await query.edit_message_text(t(code, "lang.changed", label=LANG_LABELS[code]))
    await send_welcome(
        context,
        query.message.chat_id,
        update.effective_user.first_name or "",
        code,
    )


async def help_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):
    lang = await lang_of(update)
    await update.message.reply_text(t(lang, "help.text"), parse_mode=ParseMode.HTML)


async def login_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Направить на вход в Mini App (email+пароль и объединение аккаунтов там)."""
    lang = await lang_of(update)
    await update.message.reply_text(
        t(lang, "login.text"),
        parse_mode=ParseMode.HTML,
        reply_markup=InlineKeyboardMarkup(
            [[InlineKeyboardButton(t(lang, "login.button"), web_app=WebAppInfo(url=MINIAPP_URL))]]
        ),
    )


async def tone_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Задать или очистить свободную инструкцию к очеловечиванию (хранится в БД)."""
    instruction = " ".join(context.args).strip() if context.args else ""

    db = await get_db()
    try:
        user_id = await resolve_user(db, update)
        lang = await user_lang(db, user_id)
        await set_tone(db, user_id, instruction or None)
    finally:
        await db.close()

    if instruction:
        await update.message.reply_text(
            t(lang, "tone.saved", instruction=html.escape(instruction)),
            parse_mode=ParseMode.HTML,
        )
    else:
        await update.message.reply_text(t(lang, "tone.info"), parse_mode=ParseMode.HTML)


async def status(update: Update, context: ContextTypes.DEFAULT_TYPE):
    db = await get_db()
    try:
        user_id = await resolve_user(db, update)
        lang = await user_lang(db, user_id)
        used = await get_usage(db, user_id)
        balance = await get_balance(db, user_id)
        tokens = f"{PRO_TOKENS:,}"

        if balance > 0:
            msg = t(lang, "status.balance", used=used, balance=f"{balance:,}")
        elif used < FREE_LIMIT:
            msg = t(
                lang,
                "status.free",
                used=used,
                free=FREE_LIMIT,
                left=FREE_LIMIT - used,
                tokens=tokens,
                price=PRO_PRICE_RUB,
            )
        else:
            msg = t(lang, "status.exhausted", used=used, tokens=tokens, price=PRO_PRICE_RUB)
        await update.message.reply_text(msg, parse_mode=ParseMode.HTML)
    finally:
        await db.close()


async def humanize_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handle /humanize command."""
    text = " ".join(context.args) if context.args else ""
    lang = await lang_of(update)

    if not text:
        await update.message.reply_text(t(lang, "humanize.usageHint"), parse_mode=ParseMode.HTML)
        return

    await ask_style(update, context, text, lang)


async def ask_style(update: Update, context: ContextTypes.DEFAULT_TYPE, text: str, lang: str):
    """Сохранить текст и попросить выбрать стиль."""
    context.user_data["pending_text"] = text
    await update.message.reply_text(
        t(lang, "style.ask"),
        parse_mode=ParseMode.HTML,
        reply_markup=style_keyboard(lang),
    )


async def style_callback(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Пользователь выбрал стиль — запускаем очеловечивание pending-текста."""
    query = update.callback_query
    await query.answer()
    style = query.data.split(":", 1)[1] if ":" in (query.data or "") else ""
    lang = await lang_of(update)

    if style not in STYLES:
        await query.edit_message_text(t(lang, "style.unknown"))
        return

    text = context.user_data.get("pending_text")
    if not text:
        await query.edit_message_text(t(lang, "style.lost"))
        return

    context.user_data.pop("pending_text", None)
    await process_humanize(update, context, text, style, lang)


async def handle_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Humanize any text message (или обработать кнопку)."""
    text = update.message.text or ""
    action = button_action(text)

    if action == "status":
        await status(update, context)
        return
    if action == "buy":
        await buy(update, context)
        return
    if action == "help":
        await help_cmd(update, context)
        return
    if action == "login":
        await login_cmd(update, context)
        return
    if action == "lang":
        await lang_cmd(update, context)
        return

    lang = await lang_of(update)

    if action == "humanize":
        await update.message.reply_text(t(lang, "humanize.sendText"))
        return

    if len(text) < 10:
        await update.message.reply_text(t(lang, "humanize.tooShort"))
        return

    await ask_style(update, context, text, lang)


async def process_humanize(
    update: Update,
    context: ContextTypes.DEFAULT_TYPE,
    text: str,
    style: str,
    lang: str,
):
    """Check limits/balance, humanize, log usage, deduct tokens, reply."""
    chat_id = update.effective_chat.id
    # Простой cooldown: не даём заваливать бот запросами чаще раза в 5 секунд.
    now = time.time()
    if now - context.user_data.get("last_humanize_ts", 0) < 5:
        await context.bot.send_message(chat_id, t(lang, "humanize.cooldown"))
        return
    context.user_data["last_humanize_ts"] = now

    style_display = t(lang, f"style.{style}")
    progress = f"{STYLES[style]['emoji']} {style_display}: {t(lang, 'humanize.progress')}"
    db = await get_db()
    try:
        user_id = await resolve_user(db, update)
        tone = await get_tone(db, user_id)

        msg = await context.bot.send_message(chat_id, progress)
        try:
            result = await humanize_for_user(db, user_id, text, style, tone)
        except LimitExceeded:
            await msg.delete()
            await context.bot.send_message(
                chat_id, t(lang, "humanize.limitExceeded", free=FREE_LIMIT)
            )
            return
        except FreeTierPaused:
            await msg.delete()
            await context.bot.send_message(chat_id, t(lang, "humanize.paused"))
            return
        except SocialLoginRequired:
            await msg.delete()
            await context.bot.send_message(chat_id, t(lang, "humanize.socialRequired"))
            return
        except SubscriptionRequired:
            await msg.delete()
            await context.bot.send_message(chat_id, t(lang, "humanize.subscriptionRequired"))
            return
        except TextTooLong as e:
            await msg.delete()
            hint = (
                t(lang, "humanize.tooLongFree", limit=e.limit, paid=PAID_TEXT_LIMIT)
                if e.free
                else t(lang, "humanize.tooLongPaid", limit=e.limit)
            )
            await context.bot.send_message(
                chat_id, t(lang, "humanize.tooLong", length=e.length, hint=hint)
            )
            return

        await db.commit()

        plain_tail = ""
        if result["tokens_balance"] is not None:
            plain_tail = t(lang, "humanize.balanceTail", balance=f"{result['tokens_balance']:,}")
        elif result["free_remaining"] is not None:
            plain_tail = t(lang, "humanize.freeTail", free=result["free_remaining"])

        # Telegram ограничивает сообщение ~4096 символами — длинный ответ слать файлом.
        if len(result["humanized"]) + len(plain_tail) > 4000:
            await msg.delete()
            caption = (
                t(lang, "humanize.fileCaption", style=style_display)
                if style_display
                else t(lang, "humanize.fileCaptionDone")
            )
            await context.bot.send_document(
                chat_id,
                document=io.BytesIO(result["humanized"].encode("utf-8")),
                filename="homotext.txt",
                caption=caption + plain_tail,
            )
            return

        head = t(lang, "humanize.styleHead", style=html.escape(style_display))
        response = head + result["humanized"] + plain_tail
        try:
            await msg.edit_text(response, parse_mode=ParseMode.HTML)
        except Exception:
            # в тексте могут быть символы, ломающие HTML-разметку — шлём без неё
            await msg.edit_text(result["humanized"] + plain_tail)

    except Exception:
        logging.exception("Ошибка при очеловечивании")
        await context.bot.send_message(chat_id, t(lang, "humanize.error"))
    finally:
        await db.close()


async def buy(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Список пакетов — оплата картой (ЮKassa)."""
    lang = await lang_of(update)
    db = await get_db()
    try:
        user_id = await resolve_user(db, update)
        sub_active = await has_active_subscription(db, user_id)
    finally:
        await db.close()
    # Доппакеты токенов продаём только при активной подписке Pro.
    packs = ALL_PACKS if sub_active else SUBSCRIPTION_PACKS
    buttons = [
        [
            InlineKeyboardButton(
                t(
                    lang,
                    "buy.packButton",
                    name=t(lang, f"pack.{pack_id}"),
                    price=pack["price"],
                    tokens=f"{pack['tokens']:,}",
                ),
                callback_data=f"buy:{pack_id}",
            )
        ]
        for pack_id, pack in packs.items()
    ]
    await update.message.reply_text(
        t(lang, "buy.choose"),
        parse_mode=ParseMode.HTML,
        reply_markup=InlineKeyboardMarkup(buttons),
    )


async def buy_callback(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Создать платёж ЮKassa для выбранного пакета и выдать ссылку."""
    query = update.callback_query
    await query.answer()

    pack_id = query.data.split(":", 1)[1] if ":" in (query.data or "") else ""

    db = await get_db()
    try:
        user_id = await resolve_user(db, update)
        lang = await user_lang(db, user_id)

        if pack_id not in ALL_PACKS:
            await query.edit_message_text(t(lang, "buy.unknownPack"))
            return

        # Доппакеты — только при активной подписке Pro.
        if pack_id in TOKEN_PACKS and not await has_active_subscription(db, user_id):
            await query.edit_message_text(t(lang, "buy.needPro"))
            return

        pack = ALL_PACKS[pack_id]
        referred_by = await get_referred_by(db, user_id)
        cursor = await db.execute("SELECT email FROM users WHERE id = ?", (user_id,))
        urow = await cursor.fetchone()
        user_email = urow["email"] if urow else None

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
                user_email,
            )
            url = result["payment_url"]
            db = await get_db()
            try:
                await mark_order_created(db, order_id, result["payment_id"], url)
            finally:
                await db.close()

        label = t(
            lang,
            "buy.packButton",
            name=t(lang, f"pack.{pack_id}"),
            price=price,
            tokens=f"{pack['tokens']:,}",
        )
        if discounted:
            label += t(lang, "buy.discount")
        await query.edit_message_text(
            t(lang, "buy.pay", label=label),
            parse_mode=ParseMode.HTML,
            reply_markup=InlineKeyboardMarkup(
                [[InlineKeyboardButton(t(lang, "buy.payButton"), url=url)]]
            ),
        )
    except Exception:
        logging.exception("Не удалось создать платёж")
        await query.edit_message_text(t(lang, "buy.createFailed"))


async def post_init(app: Application):
    """Меню команд (по языкам клиента) и кнопка мини-аппа внутри цикла бота."""
    for lang in LANGS:
        commands = [BotCommand(name, t(lang, f"cmd.{name}")) for name in COMMAND_NAMES]
        try:
            await app.bot.set_my_commands(commands, language_code=lang)
        except Exception:
            logging.exception("Не удалось установить команды для языка %s", lang)
    # кнопка меню (гамбургер) открывает мини-апп во всех чатах с ботом
    await app.bot.set_chat_menu_button(
        menu_button=MenuButtonWebApp(
            text=t(DEFAULT_LANG, "btn.app"), web_app=WebAppInfo(url=MINIAPP_URL)
        )
    )


async def error_handler(update: object, context: ContextTypes.DEFAULT_TYPE):
    """Логировать необработанные исключения, а не терять их молча."""
    logging.getLogger(__name__).error(
        "Необработанная ошибка при update %s", update, exc_info=context.error
    )
    if isinstance(context.error, BaseException):
        await alert_error(
            "bot",
            "Сбой в Telegram-боте: "
            f"{type(context.error).__name__}: {str(context.error)[:300]}",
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

    # Присутствие: любой апдейт обновляет last_bot_seen и статус «подписан».
    app.add_handler(TypeHandler(Update, on_any_update), group=-1)

    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("help", help_cmd))
    app.add_handler(CommandHandler("login", login_cmd))
    app.add_handler(CommandHandler("status", status))
    app.add_handler(CommandHandler("humanize", humanize_cmd))
    app.add_handler(CommandHandler("tone", tone_cmd))
    app.add_handler(CommandHandler("buy", buy))
    app.add_handler(CommandHandler("lang", lang_cmd))
    app.add_handler(CallbackQueryHandler(lang_callback, pattern="^lang:"))
    app.add_handler(CallbackQueryHandler(buy_callback, pattern="^buy:"))
    app.add_handler(CallbackQueryHandler(style_callback, pattern="^hstyle:"))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, handle_message))
    app.add_error_handler(error_handler)

    app.post_init = post_init

    print("🤖 Telegram Bot запущен...")
    app.run_polling()


if __name__ == "__main__":
    main()
