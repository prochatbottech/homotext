"""Локализация бота: ru / en / es / pt.

Здесь только строки интерфейса бота. Язык ответа самой модели задаётся языком
текста пользователя (промпт следует за вводом), поэтому переводить его не нужно.

Выбранный язык хранится в users.lang: спрашивается при первом /start и
меняется командой /lang. Пока язык не выбран, показываем селектор.
"""

LANGS = ("ru", "en", "es", "pt")
DEFAULT_LANG = "ru"

LANG_LABELS = {
    "ru": "🇷🇺 Русский",
    "en": "🇬🇧 English",
    "es": "🇪🇸 Español",
    "pt": "🇧🇷 Português",
}

# Ключи стилей берутся из lib.yandexgpt.STYLES — переводится только подпись
# (ключи style.<key>).

STRINGS: dict[str, dict[str, str]] = {
    "ru": {
        # кнопки
        "btn.humanize": "Очеловечить",
        "btn.status": "Статус",
        "btn.buy": "Купить токены",
        "btn.login": "Войти в аккаунт",
        "btn.app": "Приложение",
        "btn.help": "Помощь",
        "btn.lang": "Язык",
        "cmd.start": "👋 Начать",
        "cmd.humanize": "🔄 Очеловечить текст",
        "cmd.tone": "🎯 Своя инструкция",
        "cmd.status": "📊 Статус и баланс",
        "cmd.buy": "💳 Купить токены",
        "cmd.login": "🔑 Войти в аккаунт",
        "cmd.lang": "🌐 Сменить язык",
        "cmd.help": "ℹ️ Помощь",
        "input.placeholder": "Вставь текст или выбери команду",
        # стили
        "style.infostyle": "Инфостиль",
        "style.commercial": "Коммерческий",
        "style.business": "Деловая переписка",
        "style.seo": "Для SEO-статьи",
        "style.youth": "Молодёжный",
        "style.school": "Ученический",
        "style.student": "Студенческий",
        "style.academic": "Академический",
        "style.comments": "Комментарии",
        "style.ask": "🎭 <b>Выбери стиль очеловечивания:</b>",
        "style.unknown": "❌ Неизвестный стиль.",
        "style.lost": "😕 Текст потерялся (возможно, бот перезапускался).\nОтправь текст заново — я снова предложу выбрать стиль.",
        # язык
        "lang.choose": "🌐 <b>Выбери язык</b> / Choose your language / Elige tu idioma / Escolha o idioma:",
        "lang.changed": "✅ Язык изменён: {label}",
        # приветствие и справка
        "start.welcome": (
            "👋 Привет, {name}!\n\n"
            "Я <b>HomoText</b> — AI Text Humanizer.\n"
            "Отправь мне ChatGPT-текст, и я превращу его в живой человеческий.\n\n"
            "🎁 <b>{free} бесплатных попыток</b>.\n"
            "💎 <b>Пакет Pro</b> — {tokens} токенов за {price}₽ (оплата картой).\n\n"
            "🚀 Весь сайт — во встроенном приложении: жми кнопку «📱 Приложение».\n\n"
            "👇 Жми на кнопки внизу или используй меню команд (кнопка «/»).\n\n"
            "Команды:\n"
            "/humanize <i>текст</i> — очеловечить текст\n"
            "/tone <i>инструкция</i> — своя инструкция к стилю\n"
            "/status — статистика и баланс токенов\n"
            "/buy — купить пакет токенов\n"
            "/lang — сменить язык\n"
            "/help — помощь"
        ),
        "help.text": (
            "ℹ️ <b>HomoText — как пользоваться</b>\n\n"
            "Просто отправь мне AI-текст — я его очеловечу.\n\n"
            "<b>Команды:</b>\n"
            "/humanize <i>текст</i> — очеловечить текст\n"
            "/tone <i>инструкция</i> — своя инструкция к стилю\n"
            "/status — статистика и баланс токенов\n"
            "/buy — купить пакет токенов (картой)\n"
            "/login — войти в аккаунт сайта\n"
            "/lang — сменить язык бота\n"
            "/help — эта справка\n\n"
            "🎁 Первые 5 текстов — бесплатно.\n"
            "💎 Дальше — токены: купи пакет через /buy (оплата картой ЮKassa).\n\n"
            "🌐 Сайт: https://homotext.ru\n"
            "🤝 Партнёрская программа: https://homotext.ru/partner"
        ),
        "login.text": (
            "🔑 Вход теперь в приложении.\n\n"
            "Нажми кнопку ниже и войди по email+паролю — баланс сайта и бота объединится в один аккаунт."
        ),
        "login.button": "🔑 Войти в приложение",
        "tone.saved": (
            "🎯 <b>Инструкция сохранена:</b>\n"
            "<i>{instruction}</i>\n\n"
            "Она будет применяться к каждому очеловечиванию поверх выбранного стиля.\n"
            "Отправь <code>/tone</code> без текста, чтобы убрать её."
        ),
        "tone.info": (
            "ℹ️ <b>Своя инструкция</b>\n\n"
            "Задай её командой: <code>/tone сделай суше и без канцелярита</code>\n"
            "Она дополнит выбранный стиль. Сейчас инструкция не задана."
        ),
        # статус
        "status.balance": "📊 Очеловечено: {used}\n💎 Баланс токенов: <b>{balance}</b>\nПри исчерпании — /buy",
        "status.free": (
            "📊 Очеловечено: {used}/{free} (бесплатно)\n"
            "🎁 Осталось бесплатных: {left}\n"
            "💎 /buy — {tokens} токенов за {price} ₽"
        ),
        "status.exhausted": (
            "📊 Очеловечено: {used}\n"
            "🔒 Бесплатный лимит исчерпан, токенов нет.\n"
            "💎 /buy — {tokens} токенов за {price} ₽"
        ),
        # очеловечивание
        "humanize.sendText": "Отправь мне текст, который нужно очеловечить — просто вставь его сообщением. 🙂",
        "humanize.tooShort": "⚠️ Текст слишком короткий. Нужно хотя бы 10 символов.",
        "humanize.usageHint": (
            "ℹ️ Использование: <code>/humanize твой текст здесь</code>\n\n"
            "Или просто отправь текст сообщением — я сам пойму."
        ),
        "humanize.progress": "⏳ Очеловечиваю...",
        "humanize.cooldown": "⏳ Не так быстро — попробуй через пару секунд.",
        "humanize.paused": (
            "⏸ Бесплатные попытки временно приостановлены — дневной лимит сервиса.\n"
            "💎 Тариф работает: купи пакет токенов — /buy"
        ),
        "humanize.socialRequired": (
            "🔗 Бесплатные попытки — после привязки Telegram или Яндекса.\n"
            "Это защита от накрутки. Привяжи в аккаунте на homotext.ru — и 5 попыток твои."
        ),
        "humanize.subscriptionRequired": (
            "🔒 Токены тратятся только при активном доступе Pro.\n"
            "💎 Оформи доступ Pro на 30 дней — остаток токенов сохранится и снова заработает."
        ),
        "humanize.limitExceeded": (
            "🔒 Бесплатный лимит исчерпан ({free}/{free}), токенов нет.\n"
            "💎 Купи пакет токенов — /buy"
        ),
        "humanize.tooLongFree": "Бесплатная попытка — до {limit} знаков. На тарифе — до {paid}.",
        "humanize.tooLongPaid": "За одну обработку — не больше {limit} знаков.",
        "humanize.tooLong": "⚠️ В тексте {length} знаков. {hint}",
        "humanize.styleHead": "🎭 Стиль: <b>{style}</b>\n\n",
        "humanize.balanceTail": "\n\n💎 Баланс токенов: {balance}",
        "humanize.freeTail": "\n\n🎁 Осталось бесплатных: {free}",
        "humanize.fileCaption": "🎭 Стиль: {style}",
        "humanize.fileCaptionDone": "🎭 Готово",
        "humanize.error": "❌ Не удалось обработать текст. Попробуй ещё раз.",
        # пакеты и оплата
        "pack.pro": "Доступ на 1 месяц",
        "pack.pack_s": "Доппакет S",
        "pack.pack_m": "Доппакет M",
        "pack.pack_l": "Доппакет L",
        "buy.choose": "💳 <b>Выбери пакет</b> — оплата картой (МИР, Visa, Mastercard, СБП):",
        "buy.packButton": "{name} — {price}₽ · {tokens} токенов",
        "buy.discount": " · −20%",
        "buy.pay": (
            "💳 <b>{label}</b>\n\n"
            "Нажми кнопку ниже, чтобы оплатить картой. После оплаты токены зачислятся автоматически."
        ),
        "buy.payButton": "💳 Оплатить",
        "buy.unknownPack": "❌ Неизвестный пакет.",
        "buy.needPro": "🎫 Доппакеты токенов доступны только при активном доступе Pro. Сначала оформи доступ на 30 дней.",
        "buy.createFailed": "❌ Не удалось создать платёж. Попробуй ещё раз.",
    },
    "en": {
        "btn.humanize": "Humanize",
        "btn.status": "Status",
        "btn.buy": "Buy tokens",
        "btn.login": "Sign in",
        "btn.app": "App",
        "btn.help": "Help",
        "btn.lang": "Language",
        "cmd.start": "👋 Start",
        "cmd.humanize": "🔄 Humanize text",
        "cmd.tone": "🎯 Custom instruction",
        "cmd.status": "📊 Status and balance",
        "cmd.buy": "💳 Buy tokens",
        "cmd.login": "🔑 Sign in",
        "cmd.lang": "🌐 Change language",
        "cmd.help": "ℹ️ Help",
        "input.placeholder": "Paste your text or pick a command",
        "style.infostyle": "Infostyle",
        "style.commercial": "Commercial",
        "style.business": "Business",
        "style.seo": "SEO article",
        "style.youth": "Youth",
        "style.school": "School",
        "style.student": "Student",
        "style.academic": "Academic",
        "style.comments": "Comments",
        "style.ask": "🎭 <b>Choose a humanizing style:</b>",
        "style.unknown": "❌ Unknown style.",
        "style.lost": "😕 The text was lost (the bot may have restarted).\nSend it again — I'll offer the styles once more.",
        "lang.choose": "🌐 <b>Choose your language</b> / Выберите язык / Elige tu idioma / Escolha o idioma:",
        "lang.changed": "✅ Language changed: {label}",
        "start.welcome": (
            "👋 Hi, {name}!\n\n"
            "I'm <b>HomoText</b> — an AI text humanizer.\n"
            "Send me a ChatGPT-written text and I'll turn it into living human speech.\n\n"
            "🎁 <b>{free} free runs</b>.\n"
            "💎 <b>Pro</b> — {tokens} tokens for {price}₽ (card payment).\n\n"
            "🚀 The whole site is inside the built-in app: tap «📱 App».\n\n"
            "👇 Use the buttons below or the command menu (the «/» button).\n\n"
            "Commands:\n"
            "/humanize <i>text</i> — humanize text\n"
            "/tone <i>instruction</i> — your own instruction on top of the style\n"
            "/status — usage and token balance\n"
            "/buy — buy a token pack\n"
            "/lang — change the language\n"
            "/help — help"
        ),
        "help.text": (
            "ℹ️ <b>HomoText — how to use</b>\n\n"
            "Just send me an AI text — I'll humanize it.\n\n"
            "<b>Commands:</b>\n"
            "/humanize <i>text</i> — humanize text\n"
            "/tone <i>instruction</i> — your own instruction on top of the style\n"
            "/status — usage and token balance\n"
            "/buy — buy a token pack (card)\n"
            "/login — sign in to your account\n"
            "/lang — change the bot language\n"
            "/help — this help\n\n"
            "🎁 The first 5 texts are free.\n"
            "💎 After that — tokens: buy a pack via /buy (card payment via YooKassa).\n\n"
            "🌐 Site: https://homotext.ru\n"
            "🤝 Affiliate program: https://homotext.ru/partner"
        ),
        "login.text": (
            "🔑 Sign-in now happens in the app.\n\n"
            "Tap the button below and log in with your email+password — your site and bot balances will merge into one account."
        ),
        "login.button": "🔑 Sign in to the app",
        "tone.saved": (
            "🎯 <b>Instruction saved:</b>\n"
            "<i>{instruction}</i>\n\n"
            "It will be applied to every run on top of the chosen style.\n"
            "Send <code>/tone</code> with no text to remove it."
        ),
        "tone.info": (
            "ℹ️ <b>Your own instruction</b>\n\n"
            "Set it with: <code>/tone make it drier, no bureaucratic tone</code>\n"
            "It complements the chosen style. No instruction is set right now."
        ),
        "status.balance": "📊 Humanized: {used}\n💎 Token balance: <b>{balance}</b>\nWhen it runs out — /buy",
        "status.free": (
            "📊 Humanized: {used}/{free} (free)\n"
            "🎁 Free runs left: {left}\n"
            "💎 /buy — {tokens} tokens for {price} ₽"
        ),
        "status.exhausted": (
            "📊 Humanized: {used}\n"
            "🔒 Free limit is over and there are no tokens.\n"
            "💎 /buy — {tokens} tokens for {price} ₽"
        ),
        "humanize.sendText": "Send me the text to humanize — just paste it as a message. 🙂",
        "humanize.tooShort": "⚠️ The text is too short. At least 10 characters are needed.",
        "humanize.usageHint": (
            "ℹ️ Usage: <code>/humanize your text here</code>\n\n"
            "Or just send the text as a message — I'll figure it out."
        ),
        "humanize.progress": "⏳ Humanizing...",
        "humanize.cooldown": "⏳ Not so fast — try again in a couple of seconds.",
        "humanize.paused": (
            "⏸ Free runs are paused for today — the service's daily limit.\n"
            "💎 Paid plans still work: buy a token pack — /buy"
        ),
        "humanize.socialRequired": (
            "🔗 Free runs require a linked Telegram or Yandex account.\n"
            "It's anti-abuse protection. Link one in your account at homotext.ru — and your 5 runs are yours."
        ),
        "humanize.subscriptionRequired": (
            "🔒 Tokens can be spent only with active Pro access.\n"
            "💎 Get Pro access for 30 days — your token balance is kept and works again."
        ),
        "humanize.limitExceeded": (
            "🔒 Free limit is over ({free}/{free}) and there are no tokens.\n"
            "💎 Buy a token pack — /buy"
        ),
        "humanize.tooLongFree": "A free run is up to {limit} characters. On a paid plan — up to {paid}.",
        "humanize.tooLongPaid": "One run is at most {limit} characters.",
        "humanize.tooLong": "⚠️ The text has {length} characters. {hint}",
        "humanize.styleHead": "🎭 Style: <b>{style}</b>\n\n",
        "humanize.balanceTail": "\n\n💎 Token balance: {balance}",
        "humanize.freeTail": "\n\n🎁 Free runs left: {free}",
        "humanize.fileCaption": "🎭 Style: {style}",
        "humanize.fileCaptionDone": "🎭 Done",
        "humanize.error": "❌ Could not process the text. Please try again.",
        "pack.pro": "Monthly access",
        "pack.pack_s": "Top-up S",
        "pack.pack_m": "Top-up M",
        "pack.pack_l": "Top-up L",
        "buy.choose": "💳 <b>Choose a pack</b> — card payment (MIR, Visa, Mastercard, SBP):",
        "buy.packButton": "{name} — {price}₽ · {tokens} tokens",
        "buy.discount": " · −20%",
        "buy.pay": (
            "💳 <b>{label}</b>\n\n"
            "Tap the button below to pay by card. Tokens are credited automatically after payment."
        ),
        "buy.payButton": "💳 Pay",
        "buy.unknownPack": "❌ Unknown pack.",
        "buy.needPro": "🎫 Token top-ups are available only with active Pro access. Get access for 30 days first.",
        "buy.createFailed": "❌ Could not create the payment. Please try again.",
    },
    "es": {
        "btn.humanize": "Humanizar",
        "btn.status": "Estado",
        "btn.buy": "Comprar tokens",
        "btn.login": "Iniciar sesión",
        "btn.app": "App",
        "btn.help": "Ayuda",
        "btn.lang": "Idioma",
        "cmd.start": "👋 Empezar",
        "cmd.humanize": "🔄 Humanizar texto",
        "cmd.tone": "🎯 Instrucción propia",
        "cmd.status": "📊 Estado y saldo",
        "cmd.buy": "💳 Comprar tokens",
        "cmd.login": "🔑 Iniciar sesión",
        "cmd.lang": "🌐 Cambiar idioma",
        "cmd.help": "ℹ️ Ayuda",
        "input.placeholder": "Pega tu texto o elige un comando",
        "style.infostyle": "Infoestilo",
        "style.commercial": "Comercial",
        "style.business": "Negocios",
        "style.seo": "Artículo SEO",
        "style.youth": "Juvenil",
        "style.school": "Escolar",
        "style.student": "Estudiantil",
        "style.academic": "Académico",
        "style.comments": "Comentarios",
        "style.ask": "🎭 <b>Elige el estilo:</b>",
        "style.unknown": "❌ Estilo desconocido.",
        "style.lost": "😕 Se perdió el texto (puede que el bot se reiniciara).\nEnvíalo otra vez — volveré a ofrecer los estilos.",
        "lang.choose": "🌐 <b>Choose your language</b> / Выберите язык / Elige tu idioma / Escolha o idioma:",
        "lang.changed": "✅ Idioma cambiado: {label}",
        "start.welcome": (
            "👋 ¡Hola, {name}!\n\n"
            "Soy <b>HomoText</b> — humanizador de textos de IA.\n"
            "Envíame un texto escrito por ChatGPT y lo convertiré en lenguaje humano vivo.\n\n"
            "🎁 <b>{free} pasadas gratis</b>.\n"
            "💎 <b>Pro</b> — {tokens} tokens por {price}₽ (pago con tarjeta).\n\n"
            "🚀 Todo el sitio está dentro de la app integrada: pulsa «📱 App».\n\n"
            "👇 Usa los botones de abajo o el menú de comandos (botón «/»).\n\n"
            "Comandos:\n"
            "/humanize <i>texto</i> — humanizar el texto\n"
            "/tone <i>instrucción</i> — tu propia instrucción sobre el estilo\n"
            "/status — uso y saldo de tokens\n"
            "/buy — comprar un paquete de tokens\n"
            "/lang — cambiar el idioma\n"
            "/help — ayuda"
        ),
        "help.text": (
            "ℹ️ <b>HomoText — cómo usar</b>\n\n"
            "Solo envíame un texto de IA — lo humanizo.\n\n"
            "<b>Comandos:</b>\n"
            "/humanize <i>texto</i> — humanizar el texto\n"
            "/tone <i>instrucción</i> — tu propia instrucción sobre el estilo\n"
            "/status — uso y saldo de tokens\n"
            "/buy — comprar un paquete de tokens (tarjeta)\n"
            "/login — iniciar sesión en tu cuenta\n"
            "/lang — cambiar el idioma del bot\n"
            "/help — esta ayuda\n\n"
            "🎁 Los primeros 5 textos son gratis.\n"
            "💎 Después — tokens: compra un paquete con /buy (pago con tarjeta vía YooKassa).\n\n"
            "🌐 Sitio: https://homotext.ru\n"
            "🤝 Programa de afiliados: https://homotext.ru/partner"
        ),
        "login.text": (
            "🔑 El inicio de sesión ahora es en la app.\n\n"
            "Pulsa el botón de abajo e inicia sesión con email+contraseña — los saldos del sitio y del bot se unirán en una sola cuenta."
        ),
        "login.button": "🔑 Iniciar sesión en la app",
        "tone.saved": (
            "🎯 <b>Instrucción guardada:</b>\n"
            "<i>{instruction}</i>\n\n"
            "Se aplicará a cada pasada sobre el estilo elegido.\n"
            "Envía <code>/tone</code> sin texto para quitarla."
        ),
        "tone.info": (
            "ℹ️ <b>Tu propia instrucción</b>\n\n"
            "Configúrala con: <code>/tone hazlo más seco, sin lenguaje burocrático</code>\n"
            "Complementa el estilo elegido. Ahora mismo no hay instrucción."
        ),
        "status.balance": "📊 Humanizados: {used}\n💎 Saldo de tokens: <b>{balance}</b>\nCuando se agote — /buy",
        "status.free": (
            "📊 Humanizados: {used}/{free} (gratis)\n"
            "🎁 Pasadas gratis restantes: {left}\n"
            "💎 /buy — {tokens} tokens por {price} ₽"
        ),
        "status.exhausted": (
            "📊 Humanizados: {used}\n"
            "🔒 Se agotó el límite gratis y no hay tokens.\n"
            "💎 /buy — {tokens} tokens por {price} ₽"
        ),
        "humanize.sendText": "Envíame el texto a humanizar — solo pégalo como mensaje. 🙂",
        "humanize.tooShort": "⚠️ El texto es demasiado corto. Se necesitan al menos 10 caracteres.",
        "humanize.usageHint": (
            "ℹ️ Uso: <code>/humanize tu texto aquí</code>\n\n"
            "O simplemente envía el texto como mensaje — yo lo entiendo."
        ),
        "humanize.progress": "⏳ Humanizando...",
        "humanize.cooldown": "⏳ No tan rápido — inténtalo en un par de segundos.",
        "humanize.paused": (
            "⏸ Las pasadas gratis están en pausa por hoy — límite diario del servicio.\n"
            "💎 El plan de pago sigue funcionando: compra un paquete — /buy"
        ),
        "humanize.socialRequired": (
            "🔗 Las pasadas gratis requieren una cuenta de Telegram o Yandex vinculada.\n"
            "Es protección antabuso. Vincúlala en tu cuenta en homotext.ru — y tus 5 pasadas son tuyas."
        ),
        "humanize.subscriptionRequired": (
            "🔒 Los tokens solo se gastan con acceso Pro activo.\n"
            "💎 Obtén acceso Pro por 30 días — el saldo se conserva y vuelve a funcionar."
        ),
        "humanize.limitExceeded": (
            "🔒 Se agotó el límite gratis ({free}/{free}) y no hay tokens.\n"
            "💎 Compra un paquete de tokens — /buy"
        ),
        "humanize.tooLongFree": "Una pasada gratis admite hasta {limit} caracteres. En el plan de pago — hasta {paid}.",
        "humanize.tooLongPaid": "Una pasada admite como máximo {limit} caracteres.",
        "humanize.tooLong": "⚠️ El texto tiene {length} caracteres. {hint}",
        "humanize.styleHead": "🎭 Estilo: <b>{style}</b>\n\n",
        "humanize.balanceTail": "\n\n💎 Saldo de tokens: {balance}",
        "humanize.freeTail": "\n\n🎁 Pasadas gratis restantes: {free}",
        "humanize.fileCaption": "🎭 Estilo: {style}",
        "humanize.fileCaptionDone": "🎭 Listo",
        "humanize.error": "❌ No se pudo procesar el texto. Inténtalo de nuevo.",
        "pack.pro": "Acceso mensual",
        "pack.pack_s": "Paquete S",
        "pack.pack_m": "Paquete M",
        "pack.pack_l": "Paquete L",
        "buy.choose": "💳 <b>Elige un paquete</b> — pago con tarjeta (MIR, Visa, Mastercard, SBP):",
        "buy.packButton": "{name} — {price}₽ · {tokens} tokens",
        "buy.discount": " · −20%",
        "buy.pay": (
            "💳 <b>{label}</b>\n\n"
            "Pulsa el botón de abajo para pagar con tarjeta. Los tokens se acreditan automáticamente tras el pago."
        ),
        "buy.payButton": "💳 Pagar",
        "buy.unknownPack": "❌ Paquete desconocido.",
        "buy.needPro": "🎫 Los paquetes de tokens solo están disponibles con acceso Pro activo. Primero obtén acceso por 30 días.",
        "buy.createFailed": "❌ No se pudo crear el pago. Inténtalo de nuevo.",
    },
    "pt": {
        "btn.humanize": "Humanizar",
        "btn.status": "Status",
        "btn.buy": "Comprar tokens",
        "btn.login": "Entrar",
        "btn.app": "App",
        "btn.help": "Ajuda",
        "btn.lang": "Idioma",
        "cmd.start": "👋 Iniciar",
        "cmd.humanize": "🔄 Humanizar texto",
        "cmd.tone": "🎯 Instrução própria",
        "cmd.status": "📊 Status e saldo",
        "cmd.buy": "💳 Comprar tokens",
        "cmd.login": "🔑 Entrar",
        "cmd.lang": "🌐 Alterar idioma",
        "cmd.help": "ℹ️ Ajuda",
        "input.placeholder": "Cole o texto ou escolha um comando",
        "style.infostyle": "Infoestilo",
        "style.commercial": "Comercial",
        "style.business": "Negócios",
        "style.seo": "Artigo SEO",
        "style.youth": "Jovem",
        "style.school": "Escolar",
        "style.student": "Estudantil",
        "style.academic": "Acadêmico",
        "style.comments": "Comentários",
        "style.ask": "🎭 <b>Escolha o estilo:</b>",
        "style.unknown": "❌ Estilo desconhecido.",
        "style.lost": "😕 O texto se perdeu (talvez o bot tenha reiniciado).\nEnvie de novo — vou oferecer os estilos outra vez.",
        "lang.choose": "🌐 <b>Choose your language</b> / Выберите язык / Elige tu idioma / Escolha o idioma:",
        "lang.changed": "✅ Idioma alterado: {label}",
        "start.welcome": (
            "👋 Olá, {name}!\n\n"
            "Sou o <b>HomoText</b> — humanizador de textos de IA.\n"
            "Envie um texto escrito pelo ChatGPT e eu o transformo em linguagem humana viva.\n\n"
            "🎁 <b>{free} execuções grátis</b>.\n"
            "💎 <b>Pro</b> — {tokens} tokens por {price}₽ (pagamento com cartão).\n\n"
            "🚀 O site inteiro está dentro do app integrado: toque em «📱 App».\n\n"
            "👇 Use os botões abaixo ou o menu de comandos (botão «/»).\n\n"
            "Comandos:\n"
            "/humanize <i>texto</i> — humanizar o texto\n"
            "/tone <i>instrução</i> — sua própria instrução sobre o estilo\n"
            "/status — uso e saldo de tokens\n"
            "/buy — comprar um pacote de tokens\n"
            "/lang — alterar o idioma\n"
            "/help — ajuda"
        ),
        "help.text": (
            "ℹ️ <b>HomoText — como usar</b>\n\n"
            "Basta enviar um texto de IA — eu humanizo.\n\n"
            "<b>Comandos:</b>\n"
            "/humanize <i>texto</i> — humanizar o texto\n"
            "/tone <i>instrução</i> — sua própria instrução sobre o estilo\n"
            "/status — uso e saldo de tokens\n"
            "/buy — comprar um pacote de tokens (cartão)\n"
            "/login — entrar na sua conta\n"
            "/lang — alterar o idioma do bot\n"
            "/help — esta ajuda\n\n"
            "🎁 Os primeiros 5 textos são grátis.\n"
            "💎 Depois — tokens: compre um pacote com /buy (pagamento com cartão via YooKassa).\n\n"
            "🌐 Site: https://homotext.ru\n"
            "🤝 Programa de afiliados: https://homotext.ru/partner"
        ),
        "login.text": (
            "🔑 O login agora é no app.\n\n"
            "Toque no botão abaixo e entre com email+senha — os saldos do site e do bot se unirão numa só conta."
        ),
        "login.button": "🔑 Entrar no app",
        "tone.saved": (
            "🎯 <b>Instrução salva:</b>\n"
            "<i>{instruction}</i>\n\n"
            "Será aplicada a cada execução sobre o estilo escolhido.\n"
            "Envie <code>/tone</code> sem texto para removê-la."
        ),
        "tone.info": (
            "ℹ️ <b>Sua própria instrução</b>\n\n"
            "Defina com: <code>/tone deixe mais seco, sem linguagem burocrática</code>\n"
            "Ela complementa o estilo escolhido. No momento não há instrução."
        ),
        "status.balance": "📊 Humanizados: {used}\n💎 Saldo de tokens: <b>{balance}</b>\nQuando acabar — /buy",
        "status.free": (
            "📊 Humanizados: {used}/{free} (grátis)\n"
            "🎁 Execuções grátis restantes: {left}\n"
            "💎 /buy — {tokens} tokens por {price} ₽"
        ),
        "status.exhausted": (
            "📊 Humanizados: {used}\n"
            "🔒 O limite grátis acabou e não há tokens.\n"
            "💎 /buy — {tokens} tokens por {price} ₽"
        ),
        "humanize.sendText": "Envie o texto para humanizar — basta colá-lo como mensagem. 🙂",
        "humanize.tooShort": "⚠️ O texto é curto demais. São necessários pelo menos 10 caracteres.",
        "humanize.usageHint": (
            "ℹ️ Uso: <code>/humanize seu texto aqui</code>\n\n"
            "Ou apenas envie o texto como mensagem — eu entendo."
        ),
        "humanize.progress": "⏳ Humanizando...",
        "humanize.cooldown": "⏳ Calma — tente de novo em alguns segundos.",
        "humanize.paused": (
            "⏸ As execuções grátis estão pausadas por hoje — limite diário do serviço.\n"
            "💎 O plano pago continua funcionando: compre um pacote — /buy"
        ),
        "humanize.socialRequired": (
            "🔗 As execuções grátis exigem uma conta de Telegram ou Yandex vinculada.\n"
            "É proteção antabuso. Vincule na sua conta em homotext.ru — e as 5 execuções são suas."
        ),
        "humanize.subscriptionRequired": (
            "🔒 Os tokens só podem ser usados com acesso Pro ativo.\n"
            "💎 Obtenha acesso Pro por 30 dias — o saldo é mantido e volta a funcionar."
        ),
        "humanize.limitExceeded": (
            "🔒 O limite grátis acabou ({free}/{free}) e não há tokens.\n"
            "💎 Compre um pacote de tokens — /buy"
        ),
        "humanize.tooLongFree": "Uma execução grátis aceita até {limit} caracteres. No plano pago — até {paid}.",
        "humanize.tooLongPaid": "Uma execução aceita no máximo {limit} caracteres.",
        "humanize.tooLong": "⚠️ O texto tem {length} caracteres. {hint}",
        "humanize.styleHead": "🎭 Estilo: <b>{style}</b>\n\n",
        "humanize.balanceTail": "\n\n💎 Saldo de tokens: {balance}",
        "humanize.freeTail": "\n\n🎁 Execuções grátis restantes: {free}",
        "humanize.fileCaption": "🎭 Estilo: {style}",
        "humanize.fileCaptionDone": "🎭 Pronto",
        "humanize.error": "❌ Não foi possível processar o texto. Tente de novo.",
        "pack.pro": "Acesso mensal",
        "pack.pack_s": "Pacote S",
        "pack.pack_m": "Pacote M",
        "pack.pack_l": "Pacote L",
        "buy.choose": "💳 <b>Escolha um pacote</b> — pagamento com cartão (MIR, Visa, Mastercard, SBP):",
        "buy.packButton": "{name} — {price}₽ · {tokens} tokens",
        "buy.discount": " · −20%",
        "buy.pay": (
            "💳 <b>{label}</b>\n\n"
            "Toque no botão abaixo para pagar com cartão. Os tokens são creditados automaticamente após o pagamento."
        ),
        "buy.payButton": "💳 Pagar",
        "buy.unknownPack": "❌ Pacote desconhecido.",
        "buy.needPro": "🎫 Os pacotes de tokens só estão disponíveis com acesso Pro ativo. Primeiro obtenha acesso por 30 dias.",
        "buy.createFailed": "❌ Não foi possível criar o pagamento. Tente de novo.",
    },
}


def t(lang: str, key: str, **params) -> str:
    """Строка бота. Неизвестный язык/ключ падает на русский, а не на ключ."""
    table = STRINGS.get(lang) or STRINGS[DEFAULT_LANG]
    raw = table.get(key) or STRINGS[DEFAULT_LANG].get(key) or key
    for name, value in params.items():
        raw = raw.replace("{" + name + "}", str(value))
    return raw
