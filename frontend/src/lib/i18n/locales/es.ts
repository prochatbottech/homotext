import type { Dictionary } from "../index"

/** Español. Типизирован по русскому словарю — пропущенный ключ ломает сборку. */
const es: Dictionary = {
  // ─── Metadatos de la página ─────────────────────────────────────────────
  "meta.title": "Humanizar texto IA online — reescribir texto de IA como humano | HomoText",
  "meta.description":
    "Humaniza texto de ChatGPT y quita el rastro de IA en un clic — el resultado suena humano.",
  "meta.privacy.title": "Política de privacidad — HomoText",
  "meta.privacy.description":
    "Política de privacidad del servicio HomoText y de su extensión para Chrome",
  "meta.oferta.title": "Términos de servicio — HomoText",
  "meta.oferta.description": "Términos de servicio del HomoText",
  "meta.requisites.title": "Datos de la empresa — HomoText",
  "meta.requisites.description": "Datos del proveedor HomoText — AI Text Humanizer",
  "meta.partner.title": "Programa de afiliados — HomoText",
  "meta.partner.description":
    "Invita amigos y gana con el programa de afiliados de HomoText: 20% de las compras de tus referidos y 10% del segundo nivel.",

  // ─── Común / cabecera ───────────────────────────────────────────────────
  "header.partners": "Socios",
  "header.blog": "Blog",
  "header.admin": "Admin",
  "header.themeToggle": "Cambiar tema",
  "header.avatarAlt": "Avatar",
  "header.login": "Entrar",
  "header.account": "Cuenta",
  "header.close": "Cerrar",
  "header.language": "Idioma de la interfaz",

  // ─── Portada ────────────────────────────────────────────────────────────
  "landing.badge": "Humanizador de texto IA",
  "landing.h1": "Haz que un texto de IA suene humano",
  "landing.title1": "ChatGPT lo escribió.",
  "landing.title2": "Tú lo corregiste.",
  "landing.title3": "{brand} lo hace por ti.",
  "landing.subtitle":
    "Humaniza texto IA online: se acabaron el «en el vertiginoso mundo actual» y el «desbloquea todo tu potencial» — escritura natural, sin clichés ni construcciones repetitivas, que conserva tu sentido.",
  "landing.pricingLine1": "Humaniza texto IA — tus primeros 5 usos gratis.",
  "landing.pricingPrice": "{price}/mes",
  "landing.pricingTail": " — 100 000 tokens, y los no usados se acumulan.",
  "landing.tokenNote":
    "La facturación va por volumen de texto: cerca de 1 token por carácter. 100 000 tokens son unas 30 pasadas sobre un texto de 3000 caracteres. Reescribe texto de IA como humano gratis: hasta 1500 caracteres por pasada, tras entrar con Telegram o Google.",

  // ─── FAQ (bloque visible y marcado FAQPage) ─────────────────────────────
  "faq.title": "Preguntas frecuentes",
  "faq.1.q": "¿Cómo funciona el humanizador de texto IA?",
  "faq.1.a":
    "El servicio envía tu texto al modelo DeepSeek V4 Pro y lo reescribe para que desaparezcan los patrones típicos de la IA: clichés como «in today's landscape», conectores repetitivos y un ritmo demasiado uniforme. El sentido y los datos se mantienen; solo cambia la forma.",
  "faq.2.q": "¿HomoText evade los detectores de IA y el plagio?",
  "faq.2.a":
    "Sí. Eliminamos justo las señales que los detectores (GPTZero, Originality.ai, Turnitin, Copyleaks) y el sistema de contenido útil de Google usan para distinguir texto automático de humano: construcciones plantilla, léxico predecible y transiciones demasiado suaves. Tras reescribir, el texto se revisa para que suene natural.",
  "faq.3.q": "¿Cuánto cuesta y hay pruebas gratis?",
  "faq.3.a":
    "Las primeras 5 pasadas son gratis tras registrarte: hasta 1500 caracteres cada una. Después, el plan Pro ofrece 100 000 tokens al mes: los no usados se acumulan y puedes comprar paquetes adicionales.",
  "faq.4.q": "¿Qué son los tokens y cuántos consume un texto?",
  "faq.4.a":
    "Un token es la unidad de volumen con la que se factura. En promedio, cerca de 1 token por carácter: un texto de 3000 caracteres son unos 3000 tokens. Así, 100 000 tokens equivalen a unas 30 pasadas.",
  "faq.5.q": "¿En qué idiomas funciona HomoText?",
  "faq.5.a":
    "La interfaz y el procesamiento están disponibles en ruso, inglés, español y portugués. Puedes usar el navegador (Chrome, Edge, Brave) y el bot de Telegram @homotext_ai_bot, con el mismo saldo de tokens.",

  // ─── Pie de página ──────────────────────────────────────────────────────
  "footer.partners": "Socios",
  "footer.requisites": "Datos legales",
  "footer.oferta": "Términos",
  "footer.privacy": "Privacidad",

  // ─── Cookies ────────────────────────────────────────────────────────────
  "cookie.aria": "Consentimiento de cookies",
  "cookie.text":
    "Usamos cookies para que el sitio funcione y estadísticas anónimas de Google Analytics para saber qué mejorar. Sin consentimiento, la analítica funciona sin cookies: ninguna función del sitio queda bloqueada.",
  "cookie.accept": "Aceptar",
  "cookie.decline": "Rechazar",
  "cookie.more": "Más información",

  // ─── Ejemplos antes / después ───────────────────────────────────────────
  "examples.title": "Antes y después",
  "examples.subtitle": "A la izquierda, lo que escribe el modelo. A la derecha, cómo lo lee una persona.",
  "examples.aiLabel": "Texto de IA",
  "examples.humanLabel": "Texto humano",
  "examples.note":
    "El primer ejemplo viene de la documentación del producto; los demás son reescrituras típicas. Puedes probar tu propio texto en la demo de abajo.",
  "examples.1.label": "Correo profesional",
  "examples.1.before":
    "In today's fast-paced business landscape, leveraging innovative AI solutions is a game-changer for organizations seeking to unlock their full potential.",
  "examples.1.after":
    "AI moves fast. Most people can't keep up. Here's what actually works... been there, done that.",
  "examples.2.label": "Correo a un cliente",
  "examples.2.before":
    "Estimado cliente: en el vertiginoso mundo empresarial actual resulta esencial adoptar soluciones innovadoras para optimizar sus procesos y alcanzar la máxima eficiencia.",
  "examples.2.after":
    "¡Hola! Tus procesos pueden ir más rápido, pero no con cualquier herramienta. Miré cómo está montado tu embudo. Hay un par de puntos donde pierdes tiempo todos los días.",
  "examples.3.label": "Texto académico",
  "examples.3.before":
    "En el marco del presente trabajo es necesario señalar que la transformación digital constituye un factor clave que ejerce una influencia sustancial en el desarrollo de las organizaciones modernas.",
  "examples.3.after":
    "La transformación digital sí cambia las empresas. Pero solo da resultado donde los procesos ya están en orden; si no, acabas automatizando el caos, y bien caro. Abajo explico por qué.",

  // ─── Demo ───────────────────────────────────────────────────────────────
  "demo.aiLabel": "Texto de IA",
  "demo.placeholder": "In today's fast-paced business landscape, leveraging AI...",
  "demo.styleLabel": "Estilo",
  "demo.style.infostyle": "Infoestilo (estricto)",
  "demo.style.commercial": "Comercial / Ventas",
  "demo.style.business": "Correo de negocios",
  "demo.style.seo": "Artículo SEO",
  "demo.style.youth": "Juvenil",
  "demo.style.school": "Escolar",
  "demo.style.student": "Universitario",
  "demo.style.academic": "Académico",
  "demo.style.comments": "Comentarios",
  "demo.disciplineLabel": "Disciplina",
  "demo.disciplineAuto": "Auto (detectar)",
  "discipline.law": "Derecho",
  "discipline.economics": "Economía",
  "discipline.tech_it": "IT / ingeniería",
  "discipline.medicine": "Medicina",
  "discipline.humanities": "Humanidades",
  "discipline.natural_sciences": "Ciencias naturales",
  "demo.instructionLabel": "Instrucción propia",
  "demo.instructionPlaceholder":
    "P. ej.: hazlo más seco, sin jerga burocrática, mantén mi tono…",
  "demo.submit": "Humanizar",
  "demo.submitting": "Humanizando…",
  "demo.stage1": "Analizando el texto…",
  "demo.stage2": "Reescribiendo…",
  "demo.stage3": "Comprobando que suene natural…",
  "demo.elapsed": "{n} s transcurridos",
  "demo.error": "No se pudo procesar el texto",
  "demo.tokensUsed": "{n} tokens usados",
  "demo.balance": "saldo {n}",
  "demo.freeLeft": "usos gratis restantes: {n}",
  "demo.humanLabel": "Texto humano",
  "demo.preview": "Con formato",
  "demo.raw": "Markdown",
  "demo.hintPreview": "se copia con el formato",
  "demo.hintRaw": "editable",
  "demo.copy": "Copiar el resultado",
  "demo.copied": "Copiado",
  "demo.teaserTitle": "¡Tu texto está listo!",
  "demo.teaserHint":
    "Regístrate para ver el texto completo. Tras entrar con Telegram o Google obtienes 5 pasadas gratis de regalo.",
  "demo.teaserButton": "Registrarse",
  "demo.limitHint": "Hasta {n} caracteres por pasada.",
  "demo.freeLimitHint": "Pasadas gratis restantes: {left}. Hasta {n} caracteres por pasada.",
  "demo.freeRequiresLogin": "Las pasadas gratis se abren al vincular Telegram o Google en tu cuenta.",

  // ─── Precios ────────────────────────────────────────────────────────────
  // ─── Programa de socios (página) ────────────────────────────────────────
  "partner.title": "Programa de socios",
  "partner.soon": "Pronto",
  "partner.soonText":
    "El programa se abrirá para usuarios internacionales pronto — estamos configurando los pagos de recompensas.",
  "partner.backHome": "Volver al inicio",

  "pricing.badge": "Suscripción",
  "pricing.period": "mes",
  "pricing.timeSaved": "🔥 Ahorra más de 15 horas de edición manual al mes",
  "pricing.teamButton": "Para equipos y agencias",
  "pricing.teamTitle": "Plan de equipo (Acceso anticipado)",
  "pricing.teamText": "Un espacio de trabajo compartido para editores y redactores. Deja tu solicitud para obtener condiciones especiales para tu agencia.",
  "pricing.teamCta": "Solicitar por Telegram",
  "alternatives.compareTitle": "Comparación: HomoText vs {name}",
  "alternatives.colFeature": "Parámetro",
  "alternatives.more": "Otras comparaciones",
  "paywall.title": "Se acabaron los intentos gratis",
  "paywall.stop": "Tu texto sigue siendo sintético. No puedes enviarlo así a un cliente: las marcas de IA se ven desde el primer párrafo.",
  "paywall.value1": "Romper el ritmo mecánico de las frases",
  "paywall.value2": "Eliminar clichés («en el mundo actual», «cabe destacar»)",
  "paywall.value3": "Devolver una voz humana natural al texto",
  "paywall.once": "Pago único, sin renovación",
  "paywall.best": "Más rentable",
  "paywall.tokens": "tokens",
  "paywall.note": "Pago con tarjeta",
  "paywall.allTools": "Las 7 herramientas del estudio",
  "paywall.timeSaved": "Ahorra más de 15 horas de edición manual al mes",
  "footer.engine": "Motor de sintaxis anti-patrones",
  "footer.alternatives": "Alternativas",
  "alternatives.title": "HomoText frente a la competencia",
  "alternatives.subtitle": "Comparativas honestas de herramientas de humanización de IA: elige la que encaje en tu flujo de trabajo.",
  "seo.operatingSystem": "Web, Chrome, Edge, Brave",
  "pricing.pack.pro": "Suscripción Pro",
  "pricing.pack.month": "Acceso mensual",
  "pricing.pack.s": "Paquete S",
  "pricing.pack.m": "Paquete M",
  "pricing.pack.l": "Paquete L",
  "pricing.tokensPerMonth": "{n} tokens al mes",
  "pricing.whatIsToken": "¿Qué es un token?",
  "pricing.tokenExplainer":
    "Un token es la unidad de volumen por la que facturamos. Se cobra tanto el texto original como el resultado: 3000 caracteres ≈ 3000 tokens. Así que {n} tokens son unas 30 pasadas sobre un texto de 3000 caracteres.",
  "pricing.feature1": "{n} tokens/mes — los no usados se acumulan",
  "pricing.feature2": "Motor de sintaxis anti-patrones (elimina clichés de IA y el ritmo robótico)",
  "pricing.feature3":
    "Extensión de Chrome (funciona en Chrome, Edge, Brave) — cuenta compartida con el sitio",
  "pricing.feature4": "Bot de Telegram @homotext_ai_bot — el mismo saldo de tokens",
  "pricing.feature5": "Cancela cuando quieras",
  "pricing.subscribe": "Suscribirse — {price}/{period}",
  "pricing.more": "¿Necesitas más tokens? Añade un paquete:",
  "pricing.refDiscount": "−20% en paquetes con tu enlace de referido",
  "pricing.tokens": "{n} tokens",
  "pricing.loginToPay": "Entra en tu cuenta para pagar",
  "pricing.paymentNote":
    "Pago mediante Robokassa. Aceptamos Visa y Mastercard. Pago único por 30 días de acceso, sin renovación automática.",

  // ─── Gestión de la suscripción ──────────────────────────────────────────
  "sub.title": "Suscripción",
  "sub.status": "Estado",
  "sub.active": "Activa",
  "sub.activeUntil": "Activa hasta {date}",
  "sub.expired": "Caducada",
  "sub.none": "Sin suscripción",
  "sub.expires": "Válida hasta",
  "sub.limit": "Límite del plan",
  "sub.limitValue": "{n} tokens al mes",
  "sub.spent": "Usado",
  "sub.remaining": "Restante",
  "sub.renew": "Renovación automática",
  "sub.renewOn": "activada",
  "sub.renewOff":
    "La renovación automática está desactivada: el acceso y los tokens se mantienen hasta el final del periodo pagado.",
  "sub.unsubscribe": "Cancelar la suscripción",
  "sub.unsubscribing": "Cancelando…",
  "sub.confirm":
    "¿Cancelar la suscripción? No se renovará, pero el acceso y los tokens se mantienen hasta el final del periodo pagado.",
  "sub.cancelled":
    "Suscripción cancelada. El acceso se mantiene hasta el final del periodo pagado.",
  "sub.cancelFailed": "No se pudo cancelar la suscripción",

  // ─── Modal de pago ──────────────────────────────────────────────────────
  "pay.title": "Confirmar el pago",
  "pay.subtitle": "El pago se abrirá en la página segura del proveedor.",
  "pay.tokens": "Tokens",
  "pay.method": "Método de pago",
  "pay.methodValue": "Tarjeta",
  "pay.recurringNote":
    "La suscripción se renueva cada mes y puedes cancelarla cuando quieras. Los tokens no usados se acumulan.",
  "pay.onceNote":
    "Pago único. Los tokens se abonan justo después del pago y no caducan.",
  "pay.tokenRate": "3000 caracteres ≈ 3000 tokens.",
  "pay.cancel": "Cancelar",
  "pay.creating": "Creando el pago…",
  "pay.goToPay": "Ir al pago · {price}",
  "pay.createFailed": "No se pudo crear el pago",
  "pay.processing": "Procesando el pago",
  "pay.processingHint":
    "Normalmente tarda unos segundos. No cierres la página: los tokens se abonarán automáticamente.",
  "pay.done": "Pago completado, tokens abonados",
  "pay.credited": "+{n} tokens",
  "pay.currentBalance": "Saldo actual: {n}",
  "pay.pending": "El pago sigue en proceso",
  "pay.pendingHint":
    "Si te han cobrado, los tokens llegarán en un par de minutos. Puedes actualizar el estado o volver más tarde: el saldo está en tu cuenta.",
  "pay.refresh": "Actualizar estado",
  "pay.guest": "Inicia sesión para ver tu saldo",
  "pay.guestHint":
    "Si ya has pagado, inicia sesión como antes y tus tokens estarán ahí.",
  "pay.backHome": "← Volver al inicio",
  "pay.failed": "Pago no completado",
  "pay.failedHint":
    "El pago no se completó o se canceló. No se te ha cobrado: puedes intentarlo de nuevo.",

  // ─── Cuenta e inicio de sesión ──────────────────────────────────────────
  "account.tab.login": "Entrar",
  "account.tab.register": "Registro",
  "account.tab.profile": "Perfil",
  "account.emailPlaceholder": "Correo electrónico",
  "account.passwordPlaceholder": "Contraseña (mín. 6 caracteres)",
  "account.signIn": "Entrar",
  "account.signUp": "Crear cuenta",
  "account.or": "o",
  "account.confirm": "Confirmar",
  "account.resend": "Enviar el código otra vez",
  "account.codePrompt": "Introduce el código de 6 dígitos que enviamos a {email}",
  "account.codeSent": "Te hemos enviado un código de confirmación por correo",
  "account.codeResent": "El código se ha enviado de nuevo",
  "account.enterCode": "Introduce el código del correo o pide uno nuevo",
  "account.notFound": "No encontramos tu cuenta — regístrate",
  "account.popupBlocked":
    "El navegador bloqueó la ventana de acceso. Permite las ventanas emergentes para este sitio.",
  "account.error": "Se ha producido un error",
  "account.defaultName": "Usuario",
  "account.uploading": "Subiendo…",
  "account.uploadAvatar": "Subir avatar",
  "account.avatarFailed": "No se pudo subir el avatar",
  "account.tgLinked": "✓ Telegram vinculado — saldo compartido con el bot",
  "account.tgPrompt": "Vincula Telegram para compartir tu saldo con @{bot}:",
  "account.tgLink": "Vincular Telegram",
  "account.yandex": "Yandex",
  "account.yandexLinked": "✓ Yandex vinculado",
  "account.yandexPrompt": "Vincula Yandex para entrar con un clic:",
  "account.yandexLink": "Vincular Yandex",
  "account.google": "Google",
  "account.googleLinked": "✓ Google vinculado",
  "account.googlePrompt": "Vincula Google para entrar con un clic:",
  "account.googleLink": "Vincular Google",
  "account.apiKey.title": "Clave API (MCP)",
  "account.apiKey.hint":
    "Para herramientas externas y MCP: pega la clave en la configuración de Claude, Cursor o MiMoCode.",
  "account.apiKey.none": "No hay clave creada.",
  "account.apiKey.shownOnce":
    "Se muestra una vez: cópiala ahora. Después solo verás un prefijo enmascarado.",
  "account.apiKey.create": "Crear clave",
  "account.apiKey.rotate": "Regenerar clave",
  "account.apiKey.delete": "Eliminar",
  "account.affiliate": "Programa de socios",
  "account.copy": "Copiar",
  "account.referrals": "Referidos: {l1} (+ {l2} de nivel 2)",
  "account.earned": "Ganado: {earned}₽ · pendiente de pago: {unpaid}₽",
  "account.affiliateNote":
    "Comparte tu enlace: gana el 20% de las compras de un referido y el 10% de las de sus referidos.",
  "account.openPartner": "Abrir el panel de socios →",
  "account.topUp": "Comprar tokens",
  "account.topUpTitle": "Paquetes de tokens",
  "account.logout": "Salir",

  // ─── Acceso con Yandex (ventana emergente) ──────────────────────────────
  "auth.preparing": "Preparando…",
  "auth.statusLogin": "Iniciando sesión…",
  "auth.statusRegister": "Creando tu cuenta…",
  "auth.statusLink": "Vinculando Yandex…",
  "auth.title": "Acceso con Yandex — confirma en la ventana que se acaba de abrir",
  "auth.stateFailed": "La comprobación de estado ha fallado. Intenta iniciar sesión de nuevo.",
  "auth.loginFirst": "Primero inicia sesión",
  "auth.yandexFailed": "No se pudo iniciar sesión con Yandex",
  "auth.googleTitle": "Entrar con Google — confirma en la ventana abierta",
  "auth.googleFailed": "No se pudo iniciar sesión con Google",
  "auth.statusLinkGoogle": "Vinculando Google…",
  "auth.done": "¡Listo! Volviendo…",
  "auth.extDone": "¡Listo! Vuelve a la extensión: la sesión ya está iniciada.",
  "auth.error": "Error de acceso",
  "auth.backHome": "← Volver al inicio",

  // ─── Telegram: acceso y vinculación ─────────────────────────────────────
  "tg.badData": "Datos de autorización incorrectos",
  "tg.signingIn": "Iniciando sesión…",
  "tg.error": "Error de acceso",
  "tg.doneClose": "¡Listo! Ya puedes cerrar esta ventana.",
  "tg.done": "¡Listo! Volviendo…",
  "tg.title": "Acceso con Telegram — confirma en la ventana que se acaba de abrir",
  "tg.button": "Entrar con Telegram",
  "tg.linkTitle": "Vincula Telegram para compartir tu saldo con el bot",
  "tg.linking": "Vinculando…",
  "tg.linkFailed": "Error al vincular",
  "tg.linked": "¡Telegram vinculado! Volviendo…",

  // ─── Clúster «Estudiantes» (/students) ──────────────────────────────────
  "meta.students.title":
    "Evita la detección de IA de Turnitin y GPTZero en tu TFG y tesis | HomoText",
  "meta.students.description":
    "¿Cómo superar la detección de IA de Turnitin y GPTZero en tu trabajo o tesis? HomoText elimina las marcas de IA y eleva la originalidad por encima del 90 % en un clic.",

  "students.h1": "Cómo evitar la detección de IA en 2026 con humanización neuronal del texto",
  "students.subtitle":
    "Elevamos la originalidad de trabajos, TFG y tesis por encima del 90 % con un clic. Eliminamos las “marcas de agua” de ChatGPT. Sin caracteres ocultos ni cambios de letras: solo una reescritura semántica profunda.",
  "students.demoPlaceholder":
    "Pega la introducción de tu trabajo o TFG (hasta 1000 caracteres)...",

  "students.pain.title": "Por qué cambiar sinónimos y ocultar texto ya no funciona",
  "students.pain.text":
    "Los sistemas académicos modernos usan detección de paráfrasis y bases de datos entre universidades (Turnitin, SafeAssign, Copyleaks, GPTZero). Sus algoritmos reconocen el estilo plantilla de ChatGPT y el sinonimizado barato. Si solo cambias palabras o pegas caracteres invisibles, tu documento se marca como “sospechoso” y el profesor lo rechaza.",
  "students.pain.conclusion":
    "La única forma de pasar es cambiar la estructura de las frases, el ritmo y el estilo tal como lo haría un estudiante real.",

  "students.solution.title": "El asesino de detectores de IA: cómo subimos la originalidad de tu tesis",
  "students.solution.1.title": "Algoritmo Humanize AI",
  "students.solution.1.text":
    "No solo cambiamos palabras: reconstruimos la lógica de los párrafos. El sistema supera los detectores de Turnitin y GPTZero y el módulo de paráfrasis con IA.",
  "students.solution.2.title": "Estilo de estudiante",
  "students.solution.2.text":
    "El texto sigue siendo académico pero pierde el aire “robótico”: relleno, burocracia y repeticiones típicas de los modelos de lenguaje.",
  "students.solution.3.title": "Privacidad",
  "students.solution.3.text":
    "No publicamos tus trabajos. Tu texto nunca acaba en la base de datos de otra universidad.",
  "students.solution.4.title": "Resultado instantáneo",
  "students.solution.4.text":
    "Humanizar un texto de IA lleva unos 15 segundos. Olvídate de las noches sin dormir reescribiendo a mano.",

  "students.reviews.title": "Ya aprobaron sus exámenes con HomoText",
  "students.review1.text":
    "«Generé mi tesis en Claude, el profesor la revisó: 32 % de originalidad. La pasé por este humanizador y subió al 88 %. Aprobé el tribunal, ¡gracias!»",
  "students.review1.author": "Alex, 4.º curso",
  "students.review2.text":
    "«Pensaba cómo ocultar que el texto lo había escrito una IA. Los sinonimizadores normales hacían un desastre. HomoText lo reescribió como una persona: saqué sobresaliente en el trabajo.»",
  "students.review2.author": "María, universidad",

  "students.faq.title": "Preguntas frecuentes sobre pasar los controles de IA",
  "students.faq.1.q": "¿El detector oficial dejará pasar mi texto?",
  "students.faq.1.a":
    "Sí. Nuestro algoritmo está ajustado precisamente para superar la detección de paráfrasis con IA. El texto se reconoce como escrito por una persona y el documento mantiene el estado “limpio”.",
  "students.faq.2.q": "¿Cambiará el sentido de mi trabajo o tesis?",
  "students.faq.2.a":
    "No. HomoText conserva los datos, la terminología y la idea principal. Solo cambian el ritmo y la estructura sintáctica de las frases para elevar la originalidad.",
  "students.faq.3.q": "¿Se conservará el formato?",
  "students.faq.3.a":
    "Pegas texto plano sin formato. Después de humanizarlo, vuelve a pegarlo en tu documento de Word para mantener los estilos y las fuentes originales.",

  "students.cta.title": "¿Listo para subir tu porcentaje de originalidad?",
  "students.cta.text":
    "Regístrate ahora y obtén límites gratuitos para probar el antidetector de ChatGPT con tu propio trabajo.",
  "students.cta.button": "Empezar gratis",
  "students.backHome": "← Volver al inicio",
  "footer.students": "Para estudiantes",

  // ─── Clúster «SEO y copywriters» (/seo-copywriting) ─────────────────────
  "meta.seo.title": "Humanizar contenido IA para SEO — quitar rastros de IA del texto | HomoText",
  "meta.seo.description":
    "Humanizador de textos de IA para especialistas SEO y copywriters. Haz tu contenido de IA indetectable, reduce la densidad de palabras clave y protege tu web de Google Helpful Content.",

  "seo.h1": "Cómo quitar rastros de IA del texto y proteger tu web de los filtros",
  "seo.subtitle":
    "Quita los rastros de IA del texto online: eliminamos las «marcas de agua» de ChatGPT y Claude y hacemos que el texto suene natural, sin relleno ni spam de keywords — contenido que premian los algoritmos.",
  "seo.demoPlaceholder":
    "Pega tu artículo SEO o post generado (hasta 1000 caracteres)...",

  "seo.pain.title": "Por qué Google y los clientes rechazan el ChatGPT en bruto",
  "seo.pain.text":
    "Los modelos de lenguaje escriben con alta previsibilidad (perplexity baja) y un ritmo uniforme (burstiness baja). Los sistemas de contenido útil de Google y los clasificadores de spam detectan esos patrones y penalizan la página. En el mercado freelance los clientes usan detectores (Originality.ai, Copyleaks, GPTZero, Turnitin) y se niegan a pagar por textos robóticos con relleno y palabras clave repetidas.",

  "seo.table.title": "La diferencia que ven los algoritmos",
  "seo.table.col1": "Parámetro",
  "seo.table.col2": "ChatGPT en bruto",
  "seo.table.col3": "HomoText",
  "seo.table.r1.name": "Estilo y ritmo",
  "seo.table.r1.bad": "Frases plantilla, oraciones de la misma longitud",
  "seo.table.r1.good": "Ritmo variado, expresiones naturales, cadencia humana",
  "seo.table.r2.name": "Detectores de IA",
  "seo.table.r2.bad": "90–100 % de probabilidad de IA",
  "seo.table.r2.good": "0–10 % — se lee como humano",
  "seo.table.r3.name": "Relleno y densidad",
  "seo.table.r3.bad": "Exceso de fórmulas (“Cabe destacar…”, “En conclusión…”)",
  "seo.table.r3.good": "Texto sobrio, léxico LSI, foco en la intención",
  "seo.table.r4.name": "Riesgo de filtros SEO",
  "seo.table.r4.bad": "Crítico",
  "seo.table.r4.good": "Ninguno",

  "seo.cards.title": "Un humanizador pensado para profesionales",
  "seo.cards.1.title": "Oculta la IA en tu texto y conserva las keywords",
  "seo.cards.1.text":
    "No destrozamos tu semántica. El algoritmo trata con cuidado las keywords comerciales e informativas y reescribe solo lo que las rodea.",
  "seo.cards.2.title": "Escala contigo",
  "seo.cards.2.text":
    "Pensado para redes de sitios y producción masiva de artículos, donde importan plazos y volumen.",
  "seo.cards.3.title": "Supera Copyleaks y Originality.ai",
  "seo.cards.3.text":
    "Bajamos la densidad de palabras clave y quitamos los clichés estilísticos.",

  "seo.reviews.title": "Casos de webmasters",
  "seo.review1.text":
    "«Monté una red de 10 sitios con contenido de GPT-4. Un mes después 7 cayeron en el filtro de páginas de bajo valor de Yandex. Pasé los 3 restantes por HomoText: el tráfico subió y no hay filtros.»",
  "seo.review1.author": "Ilya, SEO Team Lead",
  "seo.review2.text":
    "«Los clientes empezaron a exigir la comprobación de IA en Originality.ai. Estaba harta de reescribir a mano. Esto me ahorra horas: lo pego, 15 segundos y el texto está vivo.»",
  "seo.review2.author": "Elena, copywriter comercial",

  "seo.faq.title": "Preguntas de los webmasters",
  "seo.faq.1.q": "¿Afecta la humanización a la densidad de palabras clave?",
  "seo.faq.1.a":
    "La semántica básica se mantiene. HomoText se centra en reconstruir la sintaxis y sustituir las construcciones de relleno. Reescribe texto de IA sin rastros y revísalo en tu analizador SEO antes de publicar.",
  "seo.faq.2.q": "¿El texto pasa Originality.ai y otros detectores estrictos?",
  "seo.faq.2.a":
    "Sí. El algoritmo está ajustado para superar los detectores anti-IA modernos elevando la entropía — la imprevisibilidad — del texto.",
  "seo.faq.3.q": "¿Tenéis API para procesamiento masivo?",
  "seo.faq.3.a":
    "Todavía no hay API pública: el procesamiento va por la web, el bot de Telegram y la extensión de Chrome. Si necesitas volúmenes industriales, escribe a @homotext_support y lo vemos.",

  "seo.cta.title": "Protege tu contenido de los filtros",
  "seo.cta.text":
    "Regístrate y recibe tus primeros límites gratis. Un eliminador de detección de IA para SEO: humaniza tu texto y pásalo por cualquier detector.",
  "seo.cta.button": "Empezar",
  "seo.backHome": "← Volver al inicio",
  "footer.seo": "Para SEO y copywriters",

  // ─── Clúster «Antidetector de ChatGPT» (/chatgpt-bypass) ────────────────
  "meta.bypass.title":
    "Humanizador de texto de ChatGPT — elimina las marcas de IA y supera ZeroGPT | HomoText",
  "meta.bypass.description":
    "¿Cansado del estilo de ChatGPT? Humaniza texto de ChatGPT: HomoText quita el relleno y la huella de máquina para que suene humano.",

  "bypass.h1": "Humaniza texto de ChatGPT — haz que suene humano",
  "bypass.subtitle":
    "Convierte texto de ChatGPT a humano: fuera las marcas de IA, las frases hechas y la estructura predecible de los modelos de OpenAI y Anthropic.",
  "bypass.demoPlaceholder":
    "Pega una respuesta de ChatGPT o Claude (hasta 1000 caracteres)...",

  "bypass.pain.title": "Por qué el texto de IA se detecta tan fácil",
  "bypass.pain.text":
    "Los modelos modernos, como GPT-4o o Claude 3.5 Sonnet, escriben correctamente pero de forma algorítmica. Repiten las mismas fórmulas (“Cabe destacar…”, “En conclusión…”), mantienen oraciones de la misma longitud y muestran baja entropía léxica. Además, los proveedores introducen marcas de agua estadísticas invisibles en la elección de palabras. Cualquier detector —ZeroGPT, GPTZero, Turnitin, Copyleaks— identifica el patrón en un segundo.",

  "bypass.cards.title": "Cómo funciona el humanizador de textos de IA",
  "bypass.cards.1.title": "Quita la marca de agua de ChatGPT",
  "bypass.cards.1.text":
    "Reescribimos texto de ChatGPT como un humano: quitamos las fórmulas que usa y reconstruimos los párrafos conservando el significado.",
  "bypass.cards.2.title": "Burstiness",
  "bypass.cards.2.text":
    "Las personas escriben de forma irregular: frases cortas alternadas con largas. HomoText reproduce ese ritmo.",
  "bypass.cards.3.title": "Funciona con varios modelos",
  "bypass.cards.3.text":
    "El algoritmo enmascara igual de bien textos de ChatGPT, Claude, Gemini, DeepSeek y YandexGPT.",
  "bypass.cards.4.title": "El significado se mantiene",
  "bypass.cards.4.text":
    "A diferencia de los sinonimizadores baratos, nunca cambiamos tus datos, cifras y terminología por sinónimos absurdos.",

  "bypass.reviews.title": "Confían en nosotros autores y creadores de contenido",
  "bypass.review1.text":
    "«Escribo posts de Telegram con Claude. Antes los lectores se quejaban del tono plástico. Empecé a pasarlos por HomoText y la interacción y el alcance subieron: el texto cobró vida.»",
  "bypass.review1.author": "Maxim, SMM manager",
  "bypass.review2.text":
    "«Un antidetector excelente. Lo usé para adaptar una carta de motivación. ZeroGPT marcaba 100 % de IA; después del procesado bajó al 4 %.»",
  "bypass.review2.author": "Anna, marketer",

  "bypass.faq.title": "Preguntas sobre superar los detectores de IA",
  "bypass.faq.1.q": "¿Funciona con los modelos más nuevos (GPT-4o, Claude 3.5)?",
  "bypass.faq.1.a":
    "Sí. Esto es un humanizador de texto de ChatGPT: el sistema analiza continuamente cómo generan texto los nuevos modelos y borra el rastro de máquina incluso de las versiones más avanzadas.",
  "bypass.faq.2.q": "¿Qué idiomas admite HomoText?",
  "bypass.faq.2.a":
    "El algoritmo elimina la detección de IA en ruso, inglés, español y portugués.",
  "bypass.faq.3.q": "¿Solo cambiáis palabras por sinónimos?",
  "bypass.faq.3.a":
    "No. El sinonimizado simple rompe la lógica del texto y se detecta con facilidad. Reescribimos texto de ChatGPT como un humano, cambiando la sintaxis y el ritmo, no las palabras.",

  "bypass.cta.title": "Deshazte de las plantillas de IA ahora",
  "bypass.cta.text":
    "¿No sabes cómo hacer que el texto de ChatGPT suene humano? Regístrate: tus primeros intentos gratis corren por nuestra cuenta.",
  "bypass.cta.button": "Humanizar texto",
  "bypass.backHome": "← Volver al inicio",
  "footer.bypass": "Antidetector de ChatGPT",

  // ─── Clúster «Detector de IA» (/ai-detector) ─────────────────────────────
  "meta.detector.title":
    "Detector de IA gratis — comprueba si un texto es IA online | HomoText",
  "meta.detector.description":
    "Comprueba si un texto lo escribió una IA: puntuación 0–100% y motivos. Gratis, 5 pasadas de regalo.",

  "detector.h1": "Comprobar si un texto es de IA — detector online",
  "detector.subtitle":
    "Pega el texto para ver la probabilidad de IA (0–100%) y el porqué. Si suena a máquina, humanízalo al momento.",
  "detector.demoPlaceholder":
    "Pega el texto que quieres comprobar (hasta 1.000 caracteres)...",

  "detector.cards.title": "Cómo funciona la detección de IA",
  "detector.cards.1.title": "Puntuación 0–100%",
  "detector.cards.1.text":
    "Mostramos la probabilidad de que el texto lo haya generado una IA y qué señales lo indican.",
  "detector.cards.2.title": "3 motivos",
  "detector.cards.2.text":
    "No es solo un número: desglosamos clichés, ritmo uniforme y léxico que delatan el texto.",
  "detector.cards.3.title": "Humaniza en un clic",
  "detector.cards.3.text":
    "¿Hay rastros de IA? Convierte el texto en escritura natural en esta misma ventana.",

  "detector.faq.title": "Preguntas frecuentes sobre detección de IA",
  "detector.faq.1.q": "¿Qué tan preciso es el detector de IA?",
  "detector.faq.1.a":
    "La puntuación es orientativa, no un veredicto: los detectores pueden fallar en ambos sentidos. Úsala como señal.",
  "detector.faq.2.q": "¿La comprobación de texto con IA es gratis?",
  "detector.faq.2.a":
    "Sí: 5 pasadas gratis tras entrar con Telegram o Google, sin tarjeta.",
  "detector.faq.3.q": "¿Y si mi texto se marca como IA?",
  "detector.faq.3.a":
    "Pásalo por HomoText: quitamos clichés y el ritmo de máquina para que lea como humano.",

  "detector.cta.title": "Comprueba tu texto ahora",
  "detector.cta.text":
    "Pega tu texto arriba para ver cuánto suena a máquina y humanízalo en un clic.",
  "detector.cta.button": "Comprobar texto",
  "detector.backHome": "← Volver al inicio",
  "footer.detector": "Detector de IA",

  // ─── Clúster «Humanizador de texto» (/ai-humanizer) ──────────────────────
  "meta.humanizer.title":
    "Humanizador de texto IA — humanizar texto IA online | HomoText",
  "meta.humanizer.description":
    "Humanizador de texto IA gratis: reescribe el texto de ChatGPT, Claude y Gemini en escritura humana y natural. Humaniza texto IA online en un clic.",

  "humanizer.h1": "Humanizador de texto IA — haz que suene humano",
  "humanizer.subtitle":
    "Reescribe el texto generado por IA en escritura humana y natural. Elimina clichés de IA y el ritmo mecánico, conservando el sentido. Las 5 primeras pasadas son gratis.",
  "humanizer.demoPlaceholder":
    "Pega texto de ChatGPT, Claude o Gemini (hasta 1000 caracteres)...",

  "humanizer.cards.title": "Cómo funciona el humanizador de texto",
  "humanizer.cards.1.title": "Rompe el ritmo mecánico",
  "humanizer.cards.1.text":
    "La IA escribe frases uniformes y predecibles. Reconstruimos la sintaxis para que se lea como escrita por una persona.",
  "humanizer.cards.2.title": "Elimina clichés de IA",
  "humanizer.cards.2.text":
    "Las frases hechas y el relleno que delatan el texto se eliminan, no solo se cambian por sinónimos.",
  "humanizer.cards.3.title": "Conserva el sentido",
  "humanizer.cards.3.text":
    "Los hechos, las cifras y el tono se mantienen. Solo cambia la envoltura robótica.",

  "humanizer.faq.title": "Humanizador de texto IA — preguntas frecuentes",
  "humanizer.faq.1.q": "¿Qué es un humanizador de texto IA?",
  "humanizer.faq.1.a":
    "Un servicio que reescribe el texto generado por IA en lenguaje humano natural: elimina clichés, equilibra el ritmo y hace que suene humano sin cambiar el sentido ni los datos.",
  "humanizer.faq.2.q": "¿El humanizador de IA es gratis?",
  "humanizer.faq.2.a":
    "Sí: las primeras 5 pasadas son gratis tras registrarse, hasta 1.500 caracteres cada una. Después, suscripción Pro o paquetes de tokens.",
  "humanizer.faq.3.q": "¿Con qué modelos de IA funciona?",
  "humanizer.faq.3.a":
    "Con texto de ChatGPT, Claude, Gemini, DeepSeek y YandexGPT — en español, inglés, portugués y ruso.",

  "humanizer.cta.title": "Humaniza tu texto ahora mismo",
  "humanizer.cta.text":
    "Pega tu texto arriba: el humanizador elimina los clichés de IA y el ritmo mecánico en un clic.",
  "humanizer.cta.button": "Humanizar texto IA",
  "humanizer.backHome": "← Volver al inicio",
  "footer.humanizer": "Humanizador de texto",

  // ─── Clúster «IA indetectable» (/undetectable-ai) ────────────────────────
  "meta.undetectable.title":
    "IA indetectable — haz que el texto de IA pase por humano | HomoText",
  "meta.undetectable.description":
    "Reescribe el texto de IA para que ya no parezca generado: elimina las marcas de ChatGPT y Claude. Texto natural y humano — 5 pasadas gratis.",

  "undetectable.h1": "IA indetectable — texto que no parece generado por IA",
  "undetectable.subtitle":
    "Reescribe el texto de IA en escritura humana y natural, sin huella mecánica. Elimina las marcas de ChatGPT, Claude y Gemini — compruébalo en cualquier detector.",
  "undetectable.demoPlaceholder":
    "Pega un texto que un detector marca como IA (hasta 1000 caracteres)...",

  "undetectable.cards.title": "Por qué los detectores marcan tu texto",
  "undetectable.cards.1.title": "Baja perplejidad",
  "undetectable.cards.1.text":
    "El modelo elige la palabra más probable, así el texto queda demasiado suave y predecible. Añadimos variedad léxica viva.",
  "undetectable.cards.2.title": "Ritmo uniforme",
  "undetectable.cards.2.text":
    "Los humanos escriben de forma irregular: frases cortas junto a largas. Devolvemos ese ritmo natural y desigual.",
  "undetectable.cards.3.title": "Construcciones hechas",
  "undetectable.cards.3.text":
    "Las frases de relleno y los clichés delatan el texto. Los eliminamos, sin caracteres ocultos ni trucos.",

  "undetectable.faq.title": "IA indetectable — preguntas frecuentes",
  "undetectable.faq.1.q": "¿Qué es la IA indetectable?",
  "undetectable.faq.1.a":
    "Texto reescrito para que no se distinga con seguridad de la escritura humana: sin ritmo mecánico, sin clichés, sin marcas de modelo.",
  "undetectable.faq.2.q": "¿Se puede detectar la IA indetectable?",
  "undetectable.faq.2.a":
    "Los detectores mejoran constantemente, así que no hay garantía del 100 %. Pero eliminamos justo las señales que buscan (perplejidad y ráfagas), así que el texto pasa de forma natural. Compruébalo en cualquier detector.",
  "undetectable.faq.3.q": "¿Es legal?",
  "undetectable.faq.3.a":
    "Sí. HomoText es un editor de estilo legal: hace tu borrador natural y legible en lugar de engañar a los verificadores con trucos técnicos.",

  "undetectable.cta.title": "Haz que tu texto suene humano",
  "undetectable.cta.text":
    "Pega tu texto arriba: eliminamos la huella mecánica para que deje de parecer generado por IA.",
  "undetectable.cta.button": "Humanizar texto IA",
  "undetectable.backHome": "← Volver al inicio",
  "footer.undetectable": "IA indetectable",

  // ─── Cuenta (/account) ──────────────────────────────────────────────────
  "meta.account.title": "Cuenta — HomoText",
  "meta.account.description":
    "Saldo de tokens, intentos gratuitos restantes y paquetes para recargar.",
  "topup.title": "Cuenta",
  "topup.balance": "Saldo: {n} tokens",
  "topup.free": "Intentos gratuitos: {n}",
  "topup.packs": "Recargar tokens",
  "topup.needLogin": "Inicia sesión en el sitio para ver tu saldo y recargar tokens.",
  "topup.login": "Iniciar sesión en el sitio",
  "topup.error": "No se pudieron cargar los datos. Actualiza la página.",
  "topup.back": "← Volver al inicio",

  // ─── Soporte (/support) ─────────────────────────────────────────────────
  "meta.support.title": "Soporte — HomoText",
  "meta.support.description":
    "Cómo contactar con el soporte de HomoText: Telegram y email. Ayudamos con la confirmación del correo, la compra de tokens y el acceso desde la extensión.",
  "support.title": "Soporte",
  "support.intro":
    "Escribe por cualquiera de los dos canales: normalmente respondemos en un día laborable. Cuéntanos qué pasó y adjunta una captura, así lo resolvemos antes.",
  "support.tgLabel": "Telegram",
  "support.tgValue": "@homotext_support",
  "support.tgNote": "El canal más rápido, responde una persona.",
  "support.emailLabel": "Email",
  "support.emailValue": "svjatoslav0312@gmail.com",
  "support.emailNote": "Si necesitas una respuesta oficial o adjuntar documentos.",
  "support.faqTitle": "Consultas frecuentes",
  "support.f1q": "No llega el correo con el código de confirmación",
  "support.f1a":
    "Revisa la carpeta de spam y que la dirección no tenga errores. El código vale 10 minutos; puedes pedir otro con «Enviar código de nuevo». Si no llega nada en una hora, escríbenos por Telegram y confirmamos la dirección manualmente.",
  "support.f2q": "Pagué tokens y el saldo no cambió",
  "support.f2a":
    "Envíanos la fecha, el importe y los últimos 4 dígitos de la tarjeta (nunca necesitamos el número completo). Comprobaremos el pago con el proveedor y abonaremos los tokens manualmente si la notificación se perdió.",
  "support.f3q": "La extensión no inicia sesión",
  "support.f3a":
    "Con email y contraseña, comprueba la distribución del teclado y Bloq Mayús. Con Telegram o Google, asegúrate de que el bloqueador de ventanas emergentes no corta la ventana. Una captura del texto del error ayuda.",
  "support.f4q": "Cómo elimino mi cuenta y mis datos",
  "support.f4a":
    "Escribe al soporte desde la dirección registrada. Eliminamos la cuenta, el historial de procesamiento y las vinculaciones, y lo confirmamos por correo. Suele tardar hasta 30 días.",
  "support.dataTitle": "Datos personales",
  "support.dataText":
    "Cómo almacenamos y tratamos los datos está en la política de privacidad y en la oferta.",
  "support.privacy": "Política de privacidad",
  "support.oferta": "Oferta",
  "support.back": "← Volver al inicio",

  // ─── Blog (/blog) ───────────────────────────────────────────────────────
  "meta.blog.title": "Blog — HomoText",
  "meta.blog.description":
    "Guías y artículos sobre humanizar texto de IA, superar detectores y proteger el contenido de los filtros.",
  "blog.title": "Blog",
  "blog.subtitle": "Guías para trabajar con texto de IA y proteger tu contenido.",
  "blog.readMore": "Leer",
  "blog.backToBlog": "← Todos los artículos",
  "blog.empty": "Aquí no hay nada todavía — los artículos llegarán pronto.",

  // ─── Estudio de texto ───────────────────────────────────────────────────
  "tools.humanize": "Humanizar",
  "tools.paraphrase": "Parafrasear",
  "tools.summarize": "Resumir",
  "tools.expand": "Expandir",
  "tools.generate": "Generar",
  "tools.detect": "Detector de IA",
  "tools.grammar": "Gramática",
  "tools.humanizeDesc": "Reescribe el texto de IA como escritura humana natural: quita los clichés y el ritmo uniforme, manteniendo el sentido.",
  "tools.paraphraseDesc": "Dice lo mismo con otras palabras, conservando sentido y tono; las palabras cambiadas se resaltan con alternativas.",
  "tools.summarizeDesc": "Condensa el texto en sus ideas y datos clave — un cuarto de la longitud.",
  "tools.expandDesc": "Desarrolla la idea: añade explicaciones, ejemplos y contexto.",
  "tools.generateDesc": "Escribe un texto nuevo desde cero a partir de tu tema o encargo (hasta 2000 caracteres).",
  "tools.detectDesc": "Estima la probabilidad de que el texto lo haya escrito una IA (0–100 %) y explica por qué.",
  "tools.grammarDesc": "Corrige ortografía y puntuación sin cambiar el sentido, y enumera las correcciones.",
  "tools.humanizeRun": "Humanizar",
  "tools.paraphraseRun": "Parafrasear",
  "tools.summarizeRun": "Resumir",
  "tools.expandRun": "Expandir",
  "tools.generateRun": "Generar",
  "tools.detectRun": "Comprobar IA",
  "tools.grammarRun": "Revisar gramática",
  "tools.subscriptionRequired": "Las herramientas de pago requieren una suscripción activa.",
  "tools.subscribe": "Suscribirse",
  "tools.paidOnly": "Pro",
  "tools.requireAuth": "Inicia sesión para usar esta herramienta.",
  "tools.topic": "Tema o encargo",
  "tools.topicPlaceholder": "P. ej. un post de Telegram sobre un lanzamiento…",
  "tools.changes": "Cambios",
  "tools.alternatives": "Alternativas",
  "tools.score": "Probabilidad de IA",
  "tools.detectDisclaimer": "Estimación heurística del modelo — no es un veredicto.",
  "tools.issues": "Correcciones",
  "editor.edit": "Editor",
  "editor.preview": "Vista previa",
  "editor.bold": "Negrita",
  "editor.italic": "Cursiva",
  "editor.h2": "Título 2",
  "editor.h3": "Título 3",
  "editor.list": "Lista",
  "editor.quote": "Cita",
  "editor.code": "Código",
  "editor.link": "Enlace",
}

export default es
