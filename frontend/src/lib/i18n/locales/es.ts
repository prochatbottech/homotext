import type { Dictionary } from "../index"

/** Español. Типизирован по русскому словарю — пропущенный ключ ломает сборку. */
const es: Dictionary = {
  // ─── Metadatos de la página ─────────────────────────────────────────────
  "meta.title": "Humanizar texto de IA (ChatGPT) online — HomoText",
  "meta.description":
    "Servicio para humanizar textos de IA. Evita el antiplagio y los detectores de IA. Haz el texto de ChatGPT 100% original en un clic.",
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
  "header.admin": "Admin",
  "header.themeToggle": "Cambiar tema",
  "header.avatarAlt": "Avatar",
  "header.login": "Entrar",
  "header.account": "Cuenta",
  "header.close": "Cerrar",
  "header.language": "Idioma de la interfaz",

  // ─── Portada ────────────────────────────────────────────────────────────
  "landing.badge": "AI Text Humanizer",
  "landing.h1": "Humanizador de textos de IA",
  "landing.title1": "ChatGPT lo escribió.",
  "landing.title2": "Tú lo corregiste.",
  "landing.title3": "{brand} lo hace por ti.",
  "landing.subtitle":
    "Elimina los patrones de IA de tu texto. Se acabaron el «en el vertiginoso mundo actual» y el «desbloquea todo tu potencial»: escritura humana de verdad, sin clichés ni construcciones repetitivas.",
  "landing.pricingLine1": "5 usos gratis.",
  "landing.pricingPrice": "{price}/mes",
  "landing.pricingTail": " — 100 000 tokens, y los no usados se acumulan.",
  "landing.tokenNote":
    "La facturación va por volumen de texto: aproximadamente 1 token por carácter. 100 000 tokens son unas 30 pasadas sobre un texto de 3000 caracteres. La pasada gratuita es más corta: hasta 1500 caracteres. Las pasadas gratis requieren entrar con Telegram o Yandex.",

  // ─── FAQ (bloque visible y marcado FAQPage) ─────────────────────────────
  "faq.title": "Preguntas frecuentes",
  "faq.1.q": "¿Cómo funciona la humanización?",
  "faq.1.a":
    "El servicio envía tu texto al modelo DeepSeek V4 Pro y lo reescribe para que desaparezcan los patrones típicos de la IA: clichés como «in today's landscape», conectores repetitivos y un ritmo demasiado uniforme. El sentido y los datos se mantienen; solo cambia la forma.",
  "faq.2.q": "¿HomoText evade los detectores de IA y el plagio?",
  "faq.2.a":
    "Sí. Eliminamos justo las señales que los detectores (GPTZero, Originality.ai, Turnitin) usan para distinguir texto automático de humano: construcciones plantilla, léxico predecible y transiciones demasiado suaves. Tras reescribir, el texto se revisa para que suene natural.",
  "faq.3.q": "¿Cuánto cuesta y hay pruebas gratis?",
  "faq.3.a":
    "Las primeras 5 pasadas son gratis tras registrarte: hasta 1500 caracteres cada una. Después, el plan Pro ofrece 100 000 tokens al mes: los no usados se acumulan y puedes comprar paquetes adicionales.",
  "faq.4.q": "¿Qué son los tokens y cuántos consume un texto?",
  "faq.4.a":
    "Un token es la unidad de volumen con la que se factura. En promedio, cerca de 1 token por carácter: un texto de 3000 caracteres son unos 3000 tokens. Así, 100 000 tokens equivalen a unas 30 pasadas.",
  "faq.5.q": "¿En qué idiomas funciona HomoText?",
  "faq.5.a":
    "La interfaz y el procesamiento están disponibles en ruso, inglés, español y portugués. Puedes usar el navegador (Chrome y Yandex Browser) y el bot de Telegram @homotext_ai_bot, con el mismo saldo de tokens.",

  // ─── Pie de página ──────────────────────────────────────────────────────
  "footer.partners": "Socios",
  "footer.requisites": "Datos legales",
  "footer.oferta": "Términos",
  "footer.privacy": "Privacidad",

  // ─── Cookies ────────────────────────────────────────────────────────────
  "cookie.aria": "Consentimiento de cookies",
  "cookie.text":
    "Usamos cookies para que el sitio funcione correctamente. Puedes aceptarlas o rechazarlas.",
  "cookie.accept": "Aceptar",
  "cookie.decline": "Rechazar",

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
  "demo.style.youth": "Juvenil",
  "demo.style.school": "Escolar",
  "demo.style.student": "Universitario",
  "demo.style.academic": "Académico",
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
    "Regístrate para ver el resultado. Tras entrar con Telegram o Yandex obtienes 5 pasadas gratis de regalo.",
  "demo.teaserButton": "Registrarse",
  "demo.limitHint": "Hasta {n} caracteres por pasada.",
  "demo.freeLimitHint": "Pasadas gratis restantes: {left}. Hasta {n} caracteres por pasada.",
  "demo.freeRequiresLogin": "Las pasadas gratis se abren al vincular Telegram o Yandex en tu cuenta.",

  // ─── Precios ────────────────────────────────────────────────────────────
  // ─── Programa de socios (página) ────────────────────────────────────────
  "partner.title": "Programa de socios",
  "partner.soon": "Pronto",
  "partner.soonText":
    "El programa se abrirá para usuarios internacionales pronto — estamos configurando los pagos de recompensas.",
  "partner.backHome": "Volver al inicio",

  "pricing.badge": "Suscripción",
  "pricing.period": "mes",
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
  "pricing.feature2": "Procesado con DeepSeek V4 Pro",
  "pricing.feature3":
    "Extensión de navegador (Chrome y Yandex Browser) — cuenta compartida con el sitio",
  "pricing.feature4": "Bot de Telegram @homotext_ai_bot — el mismo saldo de tokens",
  "pricing.feature5": "Cancela cuando quieras",
  "pricing.subscribe": "Suscribirse — {price}/{period}",
  "pricing.more": "¿Necesitas más tokens? Añade un paquete:",
  "pricing.refDiscount": "−20% en paquetes con tu enlace de referido",
  "pricing.tokens": "{n} tokens",
  "pricing.loginToPay": "Entra en tu cuenta para pagar",
  "pricing.paymentNote":
    "Pago mediante YooKassa. Aceptamos MIR, Visa, Mastercard y SBP. La suscripción se renueva cada mes. Cancela cuando quieras.",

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
    "Evitar la detección de IA online — sube la originalidad de tu TFG y tesis | HomoText",
  "meta.students.description":
    "¿Cómo superar los detectores de IA en tu trabajo o tesis? HomoText elimina las marcas de IA y eleva la originalidad por encima del 90 % en un clic. Pasa la revisión de tu universidad sin reescribir a mano.",

  "students.h1": "Cómo evitar la detección de IA en 2026 con humanización neuronal del texto",
  "students.subtitle":
    "Elevamos la originalidad de trabajos, TFG y tesis por encima del 90 % con un clic. Eliminamos las “marcas de agua” de ChatGPT. Sin caracteres ocultos ni cambios de letras: solo una reescritura semántica profunda.",
  "students.demoPlaceholder":
    "Pega la introducción de tu trabajo o TFG (hasta 1000 caracteres)...",

  "students.pain.title": "Por qué cambiar sinónimos y ocultar texto ya no funciona",
  "students.pain.text":
    "Los sistemas académicos modernos usan detección de paráfrasis y bases de datos entre universidades (Antiplagiat.VUZ, Turnitin, GPTZero). Sus algoritmos reconocen el estilo plantilla de ChatGPT y el sinonimizado barato. Si solo cambias palabras o pegas caracteres invisibles, tu documento se marca como “sospechoso” y el profesor lo rechaza.",
  "students.pain.conclusion":
    "La única forma de pasar es cambiar la estructura de las frases, el ritmo y el estilo tal como lo haría un estudiante real.",

  "students.solution.title": "El asesino de detectores de IA: cómo subimos la originalidad de tu tesis",
  "students.solution.1.title": "Algoritmo Humanize AI",
  "students.solution.1.text":
    "No solo cambiamos palabras: reconstruimos la lógica de los párrafos. El sistema supera los detectores de text.ru y el módulo de paráfrasis con IA.",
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
}

export default es
