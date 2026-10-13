/**
 * Русский словарь — ЭТАЛОН. Остальные локали типизированы по нему,
 * поэтому добавить ключ сюда и забыть в `en.ts` не получится: сборка упадёт.
 *
 * Правила:
 *  - ключи плоские, через точку, сгруппированы по областям;
 *  - `{name}` — подстановка параметра;
 *  - `{brand}` — особая подстановка: рендерится акцентным цветом (см. <Brand/>).
 */
const ru = {
  // ─── Метаданные страницы (title/description для поиска) ─────────────────
  "meta.title": "HomoText — AI Text Humanizer",
  "meta.description":
    "Преврати ChatGPT-текст в живой человеческий. Вытрави AI-паттерны за секунду.",

  // ─── Общее / шапка ──────────────────────────────────────────────────────
  "header.partners": "Партнёрам",
  "header.admin": "Админ",
  "header.themeToggle": "Переключить тему",
  "header.avatarAlt": "Аватар",
  "header.login": "Войти",
  "header.account": "Аккаунт",
  "header.close": "Закрыть",
  "header.language": "Язык интерфейса",

  // ─── Лендинг ────────────────────────────────────────────────────────────
  "landing.badge": "AI Text Humanizer",
  "landing.title1": "ChatGPT написал.",
  "landing.title2": "Ты исправил.",
  "landing.title3": "{brand} делает это за тебя.",
  "landing.subtitle":
    "Вытрави AI-паттерны из текста. Никаких «in today's landscape» и «unlock your potential» — живая человеческая речь без штампов и однообразных конструкций.",
  "landing.pricingLine1": "5 попыток бесплатно.",
  "landing.pricingPrice": "{price}/мес",
  "landing.pricingTail": " — 100 000 токенов, токены накапливаются.",
  "landing.tokenNote":
    "1 токен ≈ 3 символа текста. 100 000 токенов — это около 40–50 обработок текста на 3 000 символов.",

  // ─── Подвал ─────────────────────────────────────────────────────────────
  "footer.partners": "Партнёрам",
  "footer.requisites": "Реквизиты",
  "footer.oferta": "Оферта",
  "footer.privacy": "Конфиденциальность",

  // ─── Cookie ─────────────────────────────────────────────────────────────
  "cookie.aria": "Согласие на использование cookie",
  "cookie.text":
    "Мы используем cookie-файлы (куки) для корректной работы сайта. Вы можете принять их или отказаться.",
  "cookie.accept": "Принять",
  "cookie.decline": "Отказаться",

  // ─── Примеры «до и после» ───────────────────────────────────────────────
  "examples.title": "До и после",
  "examples.subtitle": "Слева — как пишет модель. Справа — как это читает человек.",
  "examples.aiLabel": "AI-текст",
  "examples.humanLabel": "Живой текст",
  "examples.note":
    "Первый пример — из документации продукта, остальные — типовые переработки. Свой текст можно проверить в демо ниже.",
  "examples.1.label": "Деловое письмо",
  "examples.1.before":
    "In today's fast-paced business landscape, leveraging innovative AI solutions is a game-changer for organizations seeking to unlock their full potential.",
  "examples.1.after":
    "AI moves fast. Most people can't keep up. Here's what actually works... been there, done that.",
  "examples.2.label": "Письмо клиенту",
  "examples.2.before":
    "Уважаемый клиент! В современном быстро меняющемся мире бизнеса крайне важно использовать инновационные решения для оптимизации ваших процессов и достижения максимальной эффективности.",
  "examples.2.after":
    "Здравствуйте! Процессы у вас можно ускорить — но не любыми инструментами. Я посмотрел, как устроена воронка. Пара мест, где вы теряете время каждый день.",
  "examples.3.label": "Академический текст",
  "examples.3.before":
    "В рамках данной работы необходимо отметить, что цифровая трансформация представляет собой ключевой фактор, оказывающий существенное влияние на развитие современных организаций.",
  "examples.3.after":
    "Цифровая трансформация правда меняет компании. Но эффект она даёт там, где процессы уже выстроены — иначе выходит дорогая автоматизация хаоса. Ниже разберу, почему.",

  // ─── Демо-очеловечиватель ───────────────────────────────────────────────
  "demo.aiLabel": "AI-текст",
  "demo.placeholder": "In today's fast-paced business landscape, leveraging AI...",
  "demo.styleLabel": "Стиль",
  "demo.style.youth": "Молодёжный",
  "demo.style.school": "Ученический",
  "demo.style.student": "Студенческий",
  "demo.style.academic": "Академический",
  "demo.instructionLabel": "Своя инструкция",
  "demo.instructionPlaceholder":
    "Например: сделай суше, без канцелярита, сохрани мою интонацию…",
  "demo.submit": "Очеловечить",
  "demo.submitting": "Очеловечиваю…",
  "demo.stage1": "Анализирую текст…",
  "demo.stage2": "Переписываю…",
  "demo.stage3": "Проверяю естественность…",
  "demo.elapsed": "Прошло: {n} сек",
  "demo.error": "Не удалось обработать текст",
  "demo.tokensUsed": "Списано {n} токенов",
  "demo.balance": "баланс {n}",
  "demo.freeLeft": "осталось бесплатных: {n}",
  "demo.humanLabel": "Живой текст",
  "demo.preview": "Форматированный",
  "demo.raw": "Markdown",
  "demo.hintPreview": "копируется с форматированием",
  "demo.hintRaw": "можно править",
  "demo.copy": "Копировать результат",
  "demo.copied": "Скопировано",

  // ─── Тарифы ─────────────────────────────────────────────────────────────
  "pricing.badge": "Подписка",
  "pricing.period": "мес",
  "pricing.pack.pro": "Pro подписка",
  "pricing.pack.month": "Доступ на месяц",
  "pricing.pack.s": "Доппакет S",
  "pricing.pack.m": "Доппакет M",
  "pricing.pack.l": "Доппакет L",
  "pricing.tokensPerMonth": "{n} токенов в месяц",
  "pricing.whatIsToken": "Что такое токен?",
  "pricing.tokenExplainer":
    "Токен — единица объёма текста, которой тарифицируется обработка: примерно 1 токен на 3 символа. {n} токенов ≈ 300 000 символов, то есть около 40–50 обработок текста на 3 000 символов. Списание идёт за исходный текст и за результат.",
  "pricing.feature1": "{n} токенов/мес — неиспользованные накапливаются",
  "pricing.feature2": "Обработка на DeepSeek V4 Pro",
  "pricing.feature3":
    "Расширение для браузера (Chrome и Яндекс Браузер) — общий аккаунт с сайтом",
  "pricing.feature4": "Telegram-бот @homotext_ai_bot — тот же баланс токенов",
  "pricing.feature5": "Отписка в любой момент",
  "pricing.subscribe": "Подписаться — {price}/{period}",
  "pricing.more": "Нужно больше токенов? Докупи пакет:",
  "pricing.refDiscount": "−20% по реферальной ссылке на доппакеты",
  "pricing.tokens": "{n} токенов",
  "pricing.loginToPay": "Войдите в аккаунт, чтобы оплатить",
  "pricing.paymentNote":
    "Оплата через ЮKassa. Принимаем МИР, Visa, Mastercard, СБП. Подписка списывается ежемесячно. Отписка в любой момент.",

  // ─── Управление подпиской ───────────────────────────────────────────────
  "sub.title": "Подписка",
  "sub.status": "Статус",
  "sub.statusPro": "Pro",
  "sub.statusFree": "Бесплатная",
  "sub.tokens": "Токены",
  "sub.expires": "Действует до",
  "sub.card": "Карта",
  "sub.cardLinked": "Привязана",
  "sub.unsubscribe": "Отменить подписку",
  "sub.unsubscribing": "Отменяю...",
  "sub.confirm":
    "Отменить подписку и отвязать карту? Токены сохранятся до окончания периода.",
  "sub.cancelled": "Подписка отменена. Карта отвязана.",
  "sub.cancelFailed": "Не удалось отменить подписку",

  // ─── Модалка оплаты ─────────────────────────────────────────────────────
  "pay.title": "Подтверждение оплаты",
  "pay.subtitle": "Оплата откроется на защищённой странице платёжного сервиса.",
  "pay.tokens": "Токенов",
  "pay.method": "Способ оплаты",
  "pay.methodValue": "Карта, СБП",
  "pay.recurringNote":
    "Подписка списывается ежемесячно, отписаться можно в любой момент. Неиспользованные токены накапливаются.",
  "pay.onceNote":
    "Разовый платёж. Токены начисляются сразу после оплаты и не сгорают.",
  "pay.tokenRate": "1 токен ≈ 3 символа текста.",
  "pay.cancel": "Отмена",
  "pay.creating": "Создаю платёж…",
  "pay.goToPay": "Перейти к оплате · {price}",
  "pay.createFailed": "Не удалось создать платёж",
  "pay.processing": "Оплата обрабатывается",
  "pay.processingHint":
    "Обычно это занимает несколько секунд. Не закрывайте страницу — токены зачислятся автоматически.",
  "pay.done": "Оплата прошла, токены зачислены",
  "pay.credited": "+{n} токенов",
  "pay.currentBalance": "Текущий баланс: {n}",
  "pay.pending": "Платёж ещё обрабатывается",
  "pay.pendingHint":
    "Если деньги списались, токены придут в течение пары минут. Можно обновить статус или вернуться позже — баланс виден в аккаунте.",
  "pay.refresh": "Обновить статус",
  "pay.guest": "Войдите, чтобы увидеть баланс",
  "pay.guestHint":
    "Если вы уже оплатили, войдите тем же способом, что и раньше — токены будут на месте.",
  "pay.backHome": "← Вернуться на главную",
  "pay.failed": "Платёж не завершён",
  "pay.failedHint":
    "Оплата не прошла или была отменена. Деньги не списаны — можно попробовать ещё раз.",

  // ─── Аккаунт и вход ─────────────────────────────────────────────────────
  "account.tab.login": "Вход",
  "account.tab.register": "Регистрация",
  "account.tab.profile": "Профиль",
  "account.emailPlaceholder": "Email",
  "account.passwordPlaceholder": "Пароль (мин. 6 символов)",
  "account.signIn": "Войти",
  "account.signUp": "Зарегистрироваться",
  "account.or": "или",
  "account.confirm": "Подтвердить",
  "account.resend": "Отправить код ещё раз",
  "account.codePrompt": "Введи 6-значный код из письма, отправленного на {email}",
  "account.codeSent": "Код подтверждения отправлен на email",
  "account.codeResent": "Код отправлен повторно",
  "account.enterCode": "Введи код из письма или запроси новый",
  "account.notFound": "Аккаунт не найден — зарегистрируйтесь",
  "account.popupBlocked":
    "Браузер заблокировал окно входа. Разрешите всплывающие окна для сайта.",
  "account.error": "Ошибка",
  "account.defaultName": "Пользователь",
  "account.balance": "Баланс: {n} токенов",
  "account.uploading": "Загрузка…",
  "account.uploadAvatar": "Загрузить аватар",
  "account.avatarFailed": "Не удалось загрузить аватар",
  "account.tgLinked": "✓ Telegram привязан — баланс общий с ботом",
  "account.tgPrompt": "Привяжи Telegram, чтобы баланс был общим с ботом @{bot}:",
  "account.tgLink": "Привязать Telegram",
  "account.yandex": "Яндекс",
  "account.yandexLinked": "✓ Яндекс привязан",
  "account.yandexPrompt": "Привяжи Яндекс, чтобы входить на сайт по кнопке:",
  "account.yandexLink": "Привязать Яндекс",
  "account.affiliate": "Партнёрская программа",
  "account.copy": "Копировать",
  "account.referrals": "Рефералы: {l1} (+ {l2} уровня 2)",
  "account.earned": "Заработано: {earned}₽ · к выплате: {unpaid}₽",
  "account.affiliateNote":
    "Приглашай по ссылке — получай 20% с покупок реферала и 10% с покупок его рефералов.",
  "account.openPartner": "Открыть кабинет партнёра →",
  "account.logout": "Выйти",

  // ─── Вход через Яндекс (служебное окно) ─────────────────────────────────
  "auth.preparing": "Подготовка…",
  "auth.statusLogin": "Выполняется вход…",
  "auth.statusRegister": "Регистрируем…",
  "auth.statusLink": "Привязываем Яндекс…",
  "auth.title": "Вход через Яндекс — подтверди в открывшемся окне",
  "auth.stateFailed": "Проверка состояния не прошла. Попробуйте войти снова.",
  "auth.loginFirst": "Сначала войдите в аккаунт",
  "auth.yandexFailed": "Не удалось войти через Яндекс",
  "auth.done": "Готово! Возвращаемся…",
  "auth.error": "Ошибка входа",
  "auth.backHome": "← На главную",

  // ─── Telegram: вход и привязка ──────────────────────────────────────────
  "tg.badData": "Некорректные данные авторизации",
  "tg.signingIn": "Выполняется вход…",
  "tg.error": "Ошибка входа",
  "tg.doneClose": "Готово! Можно закрыть окно.",
  "tg.done": "Готово! Возвращаемся…",
  "tg.title": "Вход через Telegram — подтверди в открывшемся окне",
  "tg.button": "Войти через Telegram",
  "tg.linkTitle": "Привяжи Telegram — баланс станет общим с ботом",
  "tg.linking": "Привязываем…",
  "tg.linkFailed": "Ошибка привязки",
  "tg.linked": "Telegram привязан! Возвращаемся…",
}

export default ru
