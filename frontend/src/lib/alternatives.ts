import type { FaqItem } from "@/lib/faq"
import type { Locale } from "@/lib/i18n"

/**
 * Каталог страниц-сравнений «HomoText vs Конкурент» (programmatic SEO, BOFU).
 *
 * Вся фактура продукта здесь строго реальная:
 * - 5 бесплатных попыток очеловечивания при регистрации (не «в день»);
 * - PRO = 100 000 токенов/мес (не «безлимит») + докупка пакетов токенов;
 * - оплата картой/СБП в рублях (RU), за рубежом — разовый платёж в $;
 * - расширение для Chrome (браузер), без «Google Docs»;
 * - Telegram Stars не упоминаем.
 */

export type KillboxRow = { feature: string; homotext: string; competitor: string }

export type CompetitorContent = {
  h1: string
  subtitle: string
  metaTitle: string
  metaDescription: string
  cta: string
  jtbdHeading: string
  jtbdText: string[]
  demoPlaceholder: string
  killbox: KillboxRow[]
  faq: FaqItem[]
}

export type Competitor = {
  slug: string
  /** Бренд конкурента (вставляется в title/h1, где нужно). */
  name: string
  content: Record<Locale, CompetitorContent>
}

export const COMPETITORS: Competitor[] = [
  {
    slug: "quillbot",
    name: "QuillBot",
    content: {
      ru: {
        h1: "HomoText — альтернатива QuillBot для русского языка",
        subtitle:
          "QuillBot хорошо перефразирует английский, но на русском работает как синонимайзер. HomoText перестраивает синтаксис и ломает «машинный ритм» — текст становится живым.",
        metaTitle: "HomoText vs QuillBot: альтернатива для русского языка (2026)",
        metaDescription:
          "Ищете аналог QuillBot на русском? HomoText не подбирает синонимы, а ломает «ритм робота» и чистит ИИ-штампы. Расширение для Chrome.",
        cta: "Попробовать бесплатно",
        jtbdHeading: "Синонимы не решают проблему «пластикового» текста",
        jtbdText: [
          "Редактор бракует текст от ChatGPT не из-за слов, а из-за монотонного «машинного ритма»: предложения одной длины, пассивный залог, вводные конструкции. QuillBot сохраняет этот каркас, просто подбирая другие слова.",
          "HomoText работает на уровне синтаксиса: дробит длинные фразы, убирает «воду» и возвращает тексту динамику живого автора.",
        ],
        demoPlaceholder: "Вставьте текст, который QuillBot перефразировал слишком «машинно»…",
        killbox: [
          { feature: "Механика", homotext: "Перестраивает синтаксис, ломает ритм", competitor: "Заменяет слова на синонимы" },
          { feature: "Русский язык", homotext: "Нативная поддержка (инфостиль)", competitor: "Базовая, англоцентричная" },
          { feature: "ИИ-штампы", homotext: "Вычищает автоматически", competitor: "Оставляет структуру ChatGPT" },
          { feature: "Расширение", homotext: "Chrome (браузер)", competitor: "Chrome" },
          { feature: "PRO", homotext: "100 000 токенов/мес + пакеты", competitor: "Подписка в $" },
        ],
        faq: [
          {
            question: "Чем HomoText лучше QuillBot для русского?",
            answer:
              "HomoText обучен на русском инфостиле: удаляет штампы («в современном мире») и перестраивает пассивный залог в активный. QuillBot просто ищет синонимы.",
          },
          {
            question: "Сколько стоит HomoText?",
            answer:
              "5 бесплатных попыток при регистрации. Дальше — PRO за 490 ₽/мес (100 000 токенов) или разовые пакеты токенов.",
          },
          {
            question: "Есть ли расширение?",
            answer: "Да, расширение для Chrome — обрабатывает текст прямо в браузере.",
          },
        ],
      },
      en: {
        h1: "HomoText — a QuillBot alternative for natural text",
        subtitle:
          "QuillBot mostly swaps words for synonyms, so the machine rhythm stays. HomoText rewrites the syntax and breaks the machine rhythm — the text becomes alive.",
        metaTitle: "HomoText vs QuillBot: natural rhythm, no AI clichés (2026)",
        metaDescription:
          "Looking for a QuillBot alternative? HomoText breaks the robot rhythm, favors active voice and removes AI clichés instead of just swapping synonyms. Chrome extension included.",
        cta: "Try free",
        jtbdHeading: "Synonyms don't fix “plastic” text",
        jtbdText: [
          "Editors reject ChatGPT text not because of words, but because of a monotonous machine rhythm: uniform sentence length, passive voice, filler phrases. QuillBot keeps that skeleton and only swaps words.",
          "HomoText works at the syntax level: splits long phrases, removes fluff and returns the rhythm of a living author.",
        ],
        demoPlaceholder: "Paste text that QuillBot paraphrased too mechanically…",
        killbox: [
          { feature: "Mechanism", homotext: "Rewrites syntax, breaks rhythm", competitor: "Swaps words for synonyms" },
          { feature: "Natural rhythm", homotext: "Breaks machine-even cadence, favors active voice", competitor: "Swaps words for synonyms" },
          { feature: "AI clichés", homotext: "Removes automatically", competitor: "Keeps ChatGPT structure" },
          { feature: "Extension", homotext: "Chrome (browser)", competitor: "Chrome" },
          { feature: "PRO", homotext: "100 000 tokens/month + packs", competitor: "USD subscription" },
        ],
        faq: [
          {
            question: "How is HomoText better than QuillBot?",
            answer:
              "HomoText rebuilds a natural rhythm, favors active voice and removes AI clichés. QuillBot mostly swaps synonyms.",
          },
          {
            question: "How much does HomoText cost?",
            answer: "5 free attempts at sign-up. Then PRO at $9/month (100 000 tokens) or one-off token packs.",
          },
          {
            question: "Is there an extension?",
            answer: "Yes, a Chrome extension — process text right in the browser.",
          },
        ],
      },
      es: {
        h1: "HomoText — alternativa a QuillBot para un texto natural",
        subtitle:
          "QuillBot sobre todo cambia palabras por sinónimos, así que el ritmo mecánico se queda. HomoText reescribe la sintaxis y rompe el ritmo mecánico: el texto cobra vida.",
        metaTitle: "HomoText vs QuillBot: ritmo natural, sin clichés de IA (2026)",
        metaDescription:
          "¿Buscas una alternativa a QuillBot? HomoText rompe el ritmo robótico, favorece la voz activa y elimina clichés de IA en vez de solo cambiar sinónimos. Extensión para Chrome.",
        cta: "Probar gratis",
        jtbdHeading: "Los sinónimos no arreglan el texto “plástico”",
        jtbdText: [
          "Los editores rechazan el texto de ChatGPT no por las palabras, sino por un ritmo mecánico monótono: frases de la misma longitud, voz pasiva, muletillas. QuillBot conserva ese esqueleto y solo cambia palabras.",
          "HomoText trabaja a nivel de sintaxis: divide frases largas, quita relleno y devuelve el ritmo de un autor vivo.",
        ],
        demoPlaceholder: "Pega el texto que QuillBot parafraseó demasiado mecánico…",
        killbox: [
          { feature: "Mecanismo", homotext: "Reescribe sintaxis, rompe el ritmo", competitor: "Cambia palabras por sinónimos" },
          { feature: "Ritmo natural", homotext: "Rompe la cadencia mecánica y favorece la voz activa", competitor: "Cambia palabras por sinónimos" },
          { feature: "Clichés de IA", homotext: "Elimina automáticamente", competitor: "Mantiene la estructura de ChatGPT" },
          { feature: "Extensión", homotext: "Chrome (navegador)", competitor: "Chrome" },
          { feature: "PRO", homotext: "100 000 tokens/mes + paquetes", competitor: "Suscripción en $" },
        ],
        faq: [
          {
            question: "¿Por qué HomoText es mejor que QuillBot?",
            answer: "HomoText reconstruye un ritmo natural, favorece la voz activa y elimina clichés de IA. QuillBot sobre todo busca sinónimos.",
          },
          {
            question: "¿Cuánto cuesta HomoText?",
            answer: "5 intentos gratis al registrarse. Luego PRO por $9/mes (100 000 tokens) o paquetes de tokens.",
          },
          {
            question: "¿Tiene extensión?",
            answer: "Sí, extensión para Chrome: procesa el texto directamente en el navegador.",
          },
        ],
      },
      pt: {
        h1: "HomoText — alternativa ao QuillBot para um texto natural",
        subtitle:
          "O QuillBot principalmente troca palavras por sinônimos, então o ritmo mecânico fica. O HomoText reescreve a sintaxe e quebra o ritmo mecânico: o texto ganha vida.",
        metaTitle: "HomoText vs QuillBot: ritmo natural, sem clichês de IA (2026)",
        metaDescription:
          "Procurando uma alternativa ao QuillBot? O HomoText quebra o ritmo robótico, favorece a voz ativa e remove clichês de IA em vez de só trocar sinônimos. Extensão para Chrome.",
        cta: "Testar grátis",
        jtbdHeading: "Sinônimos não resolvem o texto “plástico”",
        jtbdText: [
          "Editores rejeitam o texto do ChatGPT não pelas palavras, mas por um ritmo mecânico monótono: frases do mesmo tamanho, voz passiva, expressões de preenchimento. O QuillBot mantém esse esqueleto e só troca palavras.",
          "O HomoText trabalha no nível da sintaxe: divide frases longas, remove o excesso e devolve o ritmo de um autor vivo.",
        ],
        demoPlaceholder: "Cole o texto que o QuillBot parafraseou de forma mecânica demais…",
        killbox: [
          { feature: "Mecanismo", homotext: "Reescreve a sintaxe, quebra o ritmo", competitor: "Troca palavras por sinônimos" },
          { feature: "Ritmo natural", homotext: "Quebra a cadência mecânica e favorece a voz ativa", competitor: "Troca palavras por sinônimos" },
          { feature: "Clichês de IA", homotext: "Remove automaticamente", competitor: "Mantém a estrutura do ChatGPT" },
          { feature: "Extensão", homotext: "Chrome (navegador)", competitor: "Chrome" },
          { feature: "PRO", homotext: "100 000 tokens/mês + pacotes", competitor: "Assinatura em $" },
        ],
        faq: [
          {
            question: "Por que o HomoText é melhor que o QuillBot?",
            answer: "O HomoText reconstrói um ritmo natural, favorece a voz ativa e remove clichês de IA. O QuillBot principalmente busca sinônimos.",
          },
          {
            question: "Quanto custa o HomoText?",
            answer: "5 tentativas grátis no cadastro. Depois PRO por $9/mês (100 000 tokens) ou pacotes de tokens.",
          },
          {
            question: "Tem extensão?",
            answer: "Sim, extensão para Chrome: processa o texto direto no navegador.",
          },
        ],
      },
    },
  },
  {
    slug: "killer-antiplagiat",
    name: "Killer-Antiplagiat",
    content: {
      ru: {
        h1: "Безопасная альтернатива Killer-Antiplagiat",
        subtitle:
          "Сервисы «обхода» прячут текст от алгоритмов скрытыми символами и ломают вёрстку. HomoText работает легально: переписывает синтаксис, ничего не маскируя.",
        metaTitle: "Безопасная альтернатива Killer-Antiplagiat (2026)",
        metaDescription:
          "Ищете аналог Killer-Antiplagiat? HomoText легально очеловечивает текст без скрытых символов и битой кодировки — только чистая стилистическая редактура.",
        cta: "Очеловечить текст безопасно",
        jtbdHeading: "Скрытые символы — гарантированный провал",
        jtbdText: [
          "Сервисы с обещанием «100% обход» подменяют кириллицу на латиницу или вшивают невидимые пробелы. Детекторы обновляются каждые 6–8 недель: вчерашний трюк сегодня подсвечивается красным флагом «попытка технического обхода».",
          "HomoText отказывается от обещаний «невидимости». Мы перестраиваем синтаксис, убираем канцелярит и возвращаем тексту живой ритм — проверку он проходит естественно, потому что физически чист.",
        ],
        demoPlaceholder: "Вставьте текст. Мы не добавим ни одного скрытого символа.",
        killbox: [
          { feature: "Механика", homotext: "Чистая стилистическая редактура", competitor: "Подмена символов, синонимайзер" },
          { feature: "Риск разоблачения", homotext: "Нулевой (текст чистый)", competitor: "Высокий (скрытые символы)" },
          { feature: "Качество текста", homotext: "Читается как живой автор", competitor: "Опечатки и битая вёрстка" },
          { feature: "Позиционирование", homotext: "Легальный AI-редактор", competitor: "Серый сервис обхода" },
          { feature: "Расширение", homotext: "Chrome (браузер)", competitor: "Только веб-сайт" },
        ],
        faq: [
          {
            question: "Законно ли использовать HomoText?",
            answer:
              "Да. HomoText — это легальный стилистический редактор: он улучшает читабельность черновика, а не обманывает проверяющие системы техническими трюками.",
          },
          {
            question: "Пострадает ли форматирование?",
            answer:
              "Нет. Вы получаете чистый текст без «невидимых» символов и битой кодировки — можно сразу вставлять в Word или Google Docs.",
          },
          {
            question: "Сколько попыток даётся бесплатно?",
            answer: "5 бесплатных попыток очеловечивания при регистрации. Дальше — PRO за 490 ₽/мес или пакеты токенов.",
          },
        ],
      },
      en: {
        h1: "A safe Killer-Antiplagiat alternative for Russian texts",
        subtitle:
          "Bypass services hide text with invisible characters and break formatting. HomoText works legally: it rewrites syntax and masks nothing.",
        metaTitle: "Safe Killer-Antiplagiat alternative (2026)",
        metaDescription:
          "Looking for a Killer-Antiplagiat alternative? HomoText humanizes text legally, with no hidden characters or broken encoding.",
        cta: "Humanize text safely",
        jtbdHeading: "Hidden characters are a guaranteed fail",
        jtbdText: [
          "Services promising “100% bypass” swap Cyrillic for Latin lookalikes or inject invisible spaces. Detectors update every 6–8 weeks: yesterday's trick is today's “technical bypass” flag.",
          "HomoText makes no invisibility promises. We rewrite syntax, remove clichés and restore a living rhythm — the text passes naturally because it is physically clean.",
        ],
        demoPlaceholder: "Paste your text. We will not add a single hidden character.",
        killbox: [
          { feature: "Mechanism", homotext: "Clean stylistic editing", competitor: "Character swapping, synonymizer" },
          { feature: "Detection risk", homotext: "Zero (text is clean)", competitor: "High (hidden characters)" },
          { feature: "Text quality", homotext: "Reads like a real author", competitor: "Typos and broken formatting" },
          { feature: "Positioning", homotext: "Legal AI editor", competitor: "Grey bypass service" },
          { feature: "Extension", homotext: "Chrome (browser)", competitor: "Web only" },
        ],
        faq: [
          {
            question: "Is HomoText legal to use?",
            answer: "Yes. HomoText is a legal style editor: it improves readability rather than fooling checkers with technical tricks.",
          },
          {
            question: "Will formatting be affected?",
            answer: "No. You get clean text with no invisible characters or broken encoding — ready to paste into Word or Google Docs.",
          },
          {
            question: "How many free attempts?",
            answer: "5 free humanization attempts at sign-up. Then PRO at $9/month or token packs.",
          },
        ],
      },
      es: {
        h1: "Una alternativa segura a Killer-Antiplagiat",
        subtitle:
          "Los servicios de evasión ocultan el texto con caracteres invisibles y rompen el formato. HomoText trabaja legalmente: reescribe la sintaxis sin enmascarar nada.",
        metaTitle: "Alternativa segura a Killer-Antiplagiat (2026)",
        metaDescription:
          "¿Buscas una alternativa a Killer-Antiplagiat? HomoText humaniza el texto de forma legal, sin caracteres ocultos ni codificación rota.",
        cta: "Humanizar texto con seguridad",
        jtbdHeading: "Los caracteres ocultos son un fallo garantizado",
        jtbdText: [
          "Los servicios que prometen “100% de evasión” cambian cirílico por latín o inyectan espacios invisibles. Los detectores se actualizan cada 6–8 semanas: el truco de ayer hoy es una bandera de “evasión técnica”.",
          "HomoText no promete invisibilidad. Reescribimos la sintaxis, quitamos clichés y devolvemos un ritmo vivo: el texto pasa de forma natural porque es físicamente limpio.",
        ],
        demoPlaceholder: "Pega tu texto. No añadiremos ni un solo carácter oculto.",
        killbox: [
          { feature: "Mecanismo", homotext: "Edición estilística limpia", competitor: "Cambio de caracteres, sinonimizador" },
          { feature: "Riesgo de detección", homotext: "Cero (texto limpio)", competitor: "Alto (caracteres ocultos)" },
          { feature: "Calidad del texto", homotext: "Se lee como un autor real", competitor: "Erratas y formato roto" },
          { feature: "Posicionamiento", homotext: "Editor de IA legal", competitor: "Servicio de evasión gris" },
          { feature: "Extensión", homotext: "Chrome (navegador)", competitor: "Solo web" },
        ],
        faq: [
          {
            question: "¿Es legal usar HomoText?",
            answer: "Sí. HomoText es un editor de estilo legal: mejora la legibilidad en lugar de engañar a los verificadores.",
          },
          {
            question: "¿Se verá afectado el formato?",
            answer: "No. Obtienes texto limpio, sin caracteres invisibles ni codificación rota, listo para Word o Google Docs.",
          },
          {
            question: "¿Cuántos intentos gratis?",
            answer: "5 intentos gratis de humanización al registrarse. Luego PRO por $9/mes o paquetes de tokens.",
          },
        ],
      },
      pt: {
        h1: "Uma alternativa segura ao Killer-Antiplagiat",
        subtitle:
          "Serviços de evasão escondem o texto com caracteres invisíveis e quebram a formatação. O HomoText trabalha legalmente: reescreve a sintaxe sem mascarar nada.",
        metaTitle: "Alternativa segura ao Killer-Antiplagiat (2026)",
        metaDescription:
          "Procurando uma alternativa ao Killer-Antiplagiat? O HomoText humaniza o texto legalmente, sem caracteres ocultos nem codificação quebrada.",
        cta: "Humanizar texto com segurança",
        jtbdHeading: "Caracteres ocultos são um fracasso garantido",
        jtbdText: [
          "Serviços que prometem “100% de evasão” trocam cirílico por latim ou injetam espaços invisíveis. Os detectores atualizam a cada 6–8 semanas: o truque de ontem vira bandeira de “evasão técnica”.",
          "O HomoText não promete invisibilidade. Reescrevemos a sintaxe, removemos clichês e devolvemos um ritmo vivo: o texto passa naturalmente porque é fisicamente limpo.",
        ],
        demoPlaceholder: "Cole seu texto. Não adicionaremos nenhum caractere oculto.",
        killbox: [
          { feature: "Mecanismo", homotext: "Edição estilística limpa", competitor: "Troca de caracteres, sinonimizador" },
          { feature: "Risco de detecção", homotext: "Zero (texto limpo)", competitor: "Alto (caracteres ocultos)" },
          { feature: "Qualidade do texto", homotext: "Lê-se como um autor real", competitor: "Erros e formatação quebrada" },
          { feature: "Posicionamento", homotext: "Editor de IA legal", competitor: "Serviço de evasão cinza" },
          { feature: "Extensão", homotext: "Chrome (navegador)", competitor: "Somente web" },
        ],
        faq: [
          {
            question: "É legal usar o HomoText?",
            answer: "Sim. O HomoText é um editor de estilo legal: melhora a legibilidade em vez de enganar os verificadores.",
          },
          {
            question: "A formatação será afetada?",
            answer: "Não. Você recebe texto limpo, sem caracteres invisíveis nem codificação quebrada, pronto para Word ou Google Docs.",
          },
          {
            question: "Quantas tentativas grátis?",
            answer: "5 tentativas grátis de humanização no cadastro. Depois PRO por $9/mês ou pacotes de tokens.",
          },
        ],
      },
    },
  },
  {
    slug: "retext-ai",
    name: "ReText.AI",
    content: {
      ru: {
        h1: "HomoText — альтернатива ReText.AI для работы с фактурой",
        subtitle:
          "ReText.AI генерирует пересказ и может потерять факты и тон. HomoText сохраняет цифры и смысл на 100%, меняя только стилистическую оболочку.",
        metaTitle: "HomoText vs ReText.AI: сохранение фактов (2026)",
        metaDescription:
          "Аналог ReText.AI, который не пересказывает, а редактирует стиль: факты и цифры сохраняются, tone of voice — тоже. Расширение для Chrome.",
        cta: "Попробовать бесплатно",
        jtbdHeading: "Пересказ теряет фактуру. Редактура — нет",
        jtbdText: [
          "ReText.AI — это генерация нового текста: прогоняя черновик, вы получаете пересказ, в котором теряются цифры, имена и тон. Один ИИ-текст заменяется другим.",
          "HomoText редактирует только стиль: сохраняет факты и структуру, убирает «машинный ритм» и канцелярит — прямо в браузере через расширение.",
        ],
        demoPlaceholder: "Вставьте текст, в котором важно не потерять ни одной цифры…",
        killbox: [
          { feature: "Сохранение фактов", homotext: "100% (меняется только стиль)", competitor: "Пересказ, факты могут потеряться" },
          { feature: "Tone of voice", homotext: "Сохраняется", competitor: "Заменяется" },
          { feature: "Расширение", homotext: "Chrome (браузер)", competitor: "Нет" },
          { feature: "PRO", homotext: "100 000 токенов/мес + пакеты", competitor: "Подписка" },
        ],
        faq: [
          {
            question: "Чем HomoText отличается от ReText.AI?",
            answer: "HomoText — редактор стиля, а не генератор пересказа: факты, цифры и тон сохраняются, меняется только подача.",
          },
          {
            question: "Можно ли работать в браузере?",
            answer: "Да, есть расширение для Chrome — правка прямо в браузере.",
          },
          {
            question: "Сколько стоит?",
            answer: "5 бесплатных попыток при регистрации, дальше PRO 490 ₽/мес или пакеты токенов.",
          },
        ],
      },
      en: {
        h1: "HomoText — a ReText.AI alternative that keeps the facts",
        subtitle:
          "ReText.AI regenerates text and can lose facts and tone. HomoText keeps every number and meaning, changing only the style.",
        metaTitle: "HomoText vs ReText.AI: keep the facts (2026)",
        metaDescription:
          "A ReText.AI alternative that edits style instead of retelling: facts and figures survive, tone of voice too. Chrome extension included.",
        cta: "Try free",
        jtbdHeading: "Retelling loses facts. Editing doesn't",
        jtbdText: [
          "ReText.AI generates new text: running a draft through it produces a retelling where numbers, names and tone get lost. One AI text is swapped for another.",
          "HomoText edits only the style: it keeps facts and structure, removes the machine rhythm and clichés — right in the browser via the extension.",
        ],
        demoPlaceholder: "Paste text where you must not lose a single number…",
        killbox: [
          { feature: "Fact preservation", homotext: "100% (only style changes)", competitor: "Retelling, facts may be lost" },
          { feature: "Tone of voice", homotext: "Preserved", competitor: "Replaced" },
          { feature: "Extension", homotext: "Chrome (browser)", competitor: "None" },
          { feature: "PRO", homotext: "100 000 tokens/month + packs", competitor: "Subscription" },
        ],
        faq: [
          {
            question: "How is HomoText different from ReText.AI?",
            answer: "HomoText is a style editor, not a retelling generator: facts, figures and tone are preserved; only the delivery changes.",
          },
          {
            question: "Can I work in the browser?",
            answer: "Yes, there is a Chrome extension — edit right in the browser.",
          },
          {
            question: "How much does it cost?",
            answer: "5 free attempts at sign-up, then PRO at $9/month or token packs.",
          },
        ],
      },
      es: {
        h1: "HomoText — alternativa a ReText.AI que conserva los datos",
        subtitle:
          "ReText.AI regenera el texto y puede perder datos y tono. HomoText conserva cada cifra y sentido, cambiando solo el estilo.",
        metaTitle: "HomoText vs ReText.AI: conserva los datos (2026)",
        metaDescription:
          "Una alternativa a ReText.AI que edita el estilo en vez de recontar: los hechos y cifras sobreviven, igual que el tono. Extensión para Chrome.",
        cta: "Probar gratis",
        jtbdHeading: "Recontar pierde datos. Editar no",
        jtbdText: [
          "ReText.AI genera texto nuevo: al pasarlo por el borrador se obtiene un recuento donde se pierden cifras, nombres y tono. Un texto de IA se cambia por otro.",
          "HomoText edita solo el estilo: conserva hechos y estructura, elimina el ritmo mecánico y los clichés, directamente en el navegador.",
        ],
        demoPlaceholder: "Pega el texto donde no debes perder ni una cifra…",
        killbox: [
          { feature: "Conservación de hechos", homotext: "100% (solo cambia el estilo)", competitor: "Recuento, pueden perderse datos" },
          { feature: "Tono", homotext: "Se conserva", competitor: "Se reemplaza" },
          { feature: "Extensión", homotext: "Chrome (navegador)", competitor: "No" },
          { feature: "PRO", homotext: "100 000 tokens/mes + paquetes", competitor: "Suscripción" },
        ],
        faq: [
          {
            question: "¿En qué se diferencia HomoText de ReText.AI?",
            answer: "HomoText es un editor de estilo, no un generador de recuentos: conserva hechos, cifras y tono; solo cambia la presentación.",
          },
          {
            question: "¿Se puede trabajar en el navegador?",
            answer: "Sí, hay una extensión para Chrome: edita directamente en el navegador.",
          },
          {
            question: "¿Cuánto cuesta?",
            answer: "5 intentos gratis al registrarse, luego PRO por $9/mes o paquetes de tokens.",
          },
        ],
      },
      pt: {
        h1: "HomoText — alternativa ao ReText.AI que preserva os fatos",
        subtitle:
          "O ReText.AI regenera o texto e pode perder fatos e tom. O HomoText preserva cada número e sentido, mudando só o estilo.",
        metaTitle: "HomoText vs ReText.AI: preserve os fatos (2026)",
        metaDescription:
          "Uma alternativa ao ReText.AI que edita o estilo em vez de recontar: fatos e números sobrevivem, assim como o tom. Extensão para Chrome.",
        cta: "Testar grátis",
        jtbdHeading: "Recontar perde fatos. Editar não",
        jtbdText: [
          "O ReText.AI gera texto novo: ao passar o rascunho, você recebe um reconto onde números, nomes e tom se perdem. Um texto de IA vira outro.",
          "O HomoText edita só o estilo: preserva fatos e estrutura, remove o ritmo mecânico e os clichês, direto no navegador.",
        ],
        demoPlaceholder: "Cole o texto onde você não pode perder nenhum número…",
        killbox: [
          { feature: "Preservação de fatos", homotext: "100% (só o estilo muda)", competitor: "Reconto, fatos podem se perder" },
          { feature: "Tom", homotext: "Preservado", competitor: "Substituído" },
          { feature: "Extensão", homotext: "Chrome (navegador)", competitor: "Não" },
          { feature: "PRO", homotext: "100 000 tokens/mês + pacotes", competitor: "Assinatura" },
        ],
        faq: [
          {
            question: "Como o HomoText difere do ReText.AI?",
            answer: "O HomoText é um editor de estilo, não um gerador de recontos: preserva fatos, números e tom; só muda a apresentação.",
          },
          {
            question: "Dá para trabalhar no navegador?",
            answer: "Sim, há uma extensão para Chrome: edite direto no navegador.",
          },
          {
            question: "Quanto custa?",
            answer: "5 tentativas grátis no cadastro, depois PRO por $9/mês ou pacotes de tokens.",
          },
        ],
      },
    },
  },
  {
    slug: "stealthwriter",
    name: "StealthWriter / WriteHuman",
    content: {
      ru: {
        h1: "HomoText — альтернатива StealthWriter / WriteHuman",
        subtitle:
          "Чтобы обмануть детектор, эти сервисы намеренно портят текст опечатками. HomoText делает текст живым без орфографического мусора.",
        metaTitle: "HomoText vs StealthWriter: текст без опечаток (2026)",
        metaDescription:
          "Аналог StealthWriter и WriteHuman: живой текст без намеренных ошибок, оплата в рублях картой или СБП.",
        cta: "Попробовать бесплатно",
        jtbdHeading: "Обмануть детектор ≠ написать хорошо",
        jtbdText: [
          "Сервисы жёсткого обхода (StealthWriter, WriteHuman) специально вносят грамматические ошибки, чтобы сбить оценку ИИ до 0%. Итог — нечитаемый текст, который стыдно показать заказчику.",
          "HomoText ставит читабельность на первое место: убирает штампы и ломает ритм, не превращая текст в кашу. И оплачивается в рублях — без зарубежной карты.",
        ],
        demoPlaceholder: "Вставьте текст, испорченный сервисами обхода…",
        killbox: [
          { feature: "Читабельность", homotext: "Высокая, без ошибок", competitor: "Намеренные опечатки" },
          { feature: "Оплата из РФ", homotext: "Карта / СБП, рубли", competitor: "Зарубежная карта" },
          { feature: "PRO", homotext: "490 ₽/мес", competitor: "$12–20/мес" },
          { feature: "Расширение", homotext: "Chrome (браузер)", competitor: "Веб" },
        ],
        faq: [
          {
            question: "Чем HomoText лучше StealthWriter?",
            answer: "Мы не ломаем грамматику ради детектора: текст остаётся живым и чистым, без намеренных опечаток.",
          },
          {
            question: "Как оплатить из России?",
            answer: "Оплата картой или СБП в рублях — иностранная карта не нужна.",
          },
          {
            question: "Сколько стоит?",
            answer: "5 попыток бесплатно при регистрации, дальше PRO 490 ₽/мес или пакеты токенов.",
          },
        ],
      },
      en: {
        h1: "HomoText — a StealthWriter / WriteHuman alternative",
        subtitle:
          "To fool detectors, those services deliberately corrupt text with typos. HomoText makes text alive without orthographic mess.",
        metaTitle: "HomoText vs StealthWriter: text without typos (2026)",
        metaDescription:
          "A StealthWriter and WriteHuman alternative: living text without deliberate errors, payable in USD.",
        cta: "Try free",
        jtbdHeading: "Fooling a detector ≠ writing well",
        jtbdText: [
          "Hard-bypass services (StealthWriter, WriteHuman) deliberately inject grammar errors to drop the AI score to 0%. The result is unreadable text you'd be ashamed to send.",
          "HomoText puts readability first: it removes clichés and breaks rhythm without turning text into mush. And it's payable in USD.",
        ],
        demoPlaceholder: "Paste text that bypass services have mangled…",
        killbox: [
          { feature: "Readability", homotext: "High, no errors", competitor: "Deliberate typos" },
          { feature: "Pricing", homotext: "$9/month, no annual lock-in, packs from $5", competitor: "Annual commitment" },
          { feature: "PRO", homotext: "$9/month", competitor: "$12–20/month" },
          { feature: "Extension", homotext: "Chrome (browser)", competitor: "Web" },
        ],
        faq: [
          {
            question: "How is HomoText better than StealthWriter?",
            answer: "We don't break grammar to please a detector: text stays living and clean, without deliberate typos.",
          },
          {
            question: "Is there a long-term commitment?",
            answer: "No. PRO is $9/month with no forced annual plan, and one-off packs start at $5. Cancel any time.",
          },
          {
            question: "How much does it cost?",
            answer: "5 free attempts at sign-up, then PRO at $9/month or token packs.",
          },
        ],
      },
      es: {
        h1: "HomoText — alternativa a StealthWriter / WriteHuman",
        subtitle:
          "Para engañar a los detectores, esos servicios corrompen el texto con erratas. HomoText da texto vivo sin basura ortográfica.",
        metaTitle: "HomoText vs StealthWriter: texto sin erratas (2026)",
        metaDescription:
          "Una alternativa a StealthWriter y WriteHuman: texto vivo sin errores deliberados, pagable en USD.",
        cta: "Probar gratis",
        jtbdHeading: "Engañar a un detector ≠ escribir bien",
        jtbdText: [
          "Los servicios de evasión dura (StealthWriter, WriteHuman) inyectan errores gramaticales a propósito para bajar la puntuación de IA a 0%. El resultado es texto ilegible.",
          "HomoText prioriza la legibilidad: elimina clichés y rompe el ritmo sin convertir el texto en papilla. Y se paga en USD.",
        ],
        demoPlaceholder: "Pega el texto que los servicios de evasión han destrozado…",
        killbox: [
          { feature: "Legibilidad", homotext: "Alta, sin errores", competitor: "Erratas deliberadas" },
          { feature: "Precio", homotext: "$9/mes, sin plan anual forzado, paquetes desde $5", competitor: "Compromiso anual" },
          { feature: "PRO", homotext: "$9/mes", competitor: "$12–20/mes" },
          { feature: "Extensión", homotext: "Chrome (navegador)", competitor: "Web" },
        ],
        faq: [
          {
            question: "¿Por qué HomoText es mejor que StealthWriter?",
            answer: "No rompemos la gramática para contentar a un detector: el texto sigue vivo y limpio, sin erratas deliberadas.",
          },
          {
            question: "¿Hay un compromiso a largo plazo?",
            answer: "No. PRO cuesta $9/mes sin plan anual forzado y los paquetes únicos parten de $5. Cancela cuando quieras.",
          },
          {
            question: "¿Cuánto cuesta?",
            answer: "5 intentos gratis al registrarse, luego PRO por $9/mes o paquetes de tokens.",
          },
        ],
      },
      pt: {
        h1: "HomoText — alternativa ao StealthWriter / WriteHuman",
        subtitle:
          "Para enganar detectores, esses serviços corrompem o texto com erros. O HomoText dá texto vivo sem lixo ortográfico.",
        metaTitle: "HomoText vs StealthWriter: texto sem erros (2026)",
        metaDescription:
          "Uma alternativa ao StealthWriter e WriteHuman: texto vivo sem erros deliberados, pagável em USD.",
        cta: "Testar grátis",
        jtbdHeading: "Enganar um detector ≠ escrever bem",
        jtbdText: [
          "Serviços de evasão dura (StealthWriter, WriteHuman) injetam erros gramaticais de propósito para zerar a pontuação de IA. O resultado é texto ilegível.",
          "O HomoText prioriza a legibilidade: remove clichês e quebra o ritmo sem virar papinha. E se paga em USD.",
        ],
        demoPlaceholder: "Cole o texto que os serviços de evasão estragaram…",
        killbox: [
          { feature: "Legibilidade", homotext: "Alta, sem erros", competitor: "Erros deliberados" },
          { feature: "Preço", homotext: "$9/mês, sem plano anual forçado, pacotes a partir de $5", competitor: "Compromisso anual" },
          { feature: "PRO", homotext: "$9/mês", competitor: "$12–20/mês" },
          { feature: "Extensão", homotext: "Chrome (navegador)", competitor: "Web" },
        ],
        faq: [
          {
            question: "Por que o HomoText é melhor que o StealthWriter?",
            answer: "Não quebramos a gramática para agradar um detector: o texto continua vivo e limpo, sem erros deliberados.",
          },
          {
            question: "Há compromisso de longo prazo?",
            answer: "Não. O PRO custa $9/mês sem plano anual forçado e os pacotes avulsos partem de $5. Cancele quando quiser.",
          },
          {
            question: "Quanto custa?",
            answer: "5 tentativas grátis no cadastro, depois PRO por $9/mês ou pacotes de tokens.",
          },
        ],
      },
    },
  },
  {
    slug: "chatgpt",
    name: "ChatGPT / Claude",
    content: {
      ru: {
        h1: "HomoText вместо промптов «пиши как человек» в ChatGPT",
        subtitle:
          "Сколько ни проси модель избегать штампов — она скатывается в лексику усреднённого интернета. HomoText делает это одной кнопкой.",
        metaTitle: "HomoText vs промпты в ChatGPT (2026)",
        metaDescription:
          "Перестаньте писать мега-промпты: HomoText убирает ИИ-штампы одной кнопкой, без ручной правки.",
        cta: "Попробовать бесплатно",
        jtbdHeading: "Промпт «пиши как человек» не работает стабильно",
        jtbdText: [
          "Модель, сколько ни проси «избегать штампов», всё равно скатывается в лексику усреднённого интернета («В современном мире…»). Каждый раз — мега-промпт на три абзаца и ручная правка.",
          "HomoText — встроенный анти-штамп движок: одна кнопка в браузере экономит 20 минут споров с ChatGPT.",
        ],
        demoPlaceholder: "Вставьте текст от ChatGPT, который звучит «машинно»…",
        killbox: [
          { feature: "Стабильность", homotext: "Детерминированный движок", competitor: "Разный результат каждый раз" },
          { feature: "Время", homotext: "Одна кнопка", competitor: "Мега-промпты и ручная правка" },
          { feature: "Расширение", homotext: "Chrome (браузер)", competitor: "—" },
          { feature: "Цена", homotext: "5 бесплатно + 490 ₽/мес", competitor: "Зависит от подписки LLM" },
        ],
        faq: [
          {
            question: "Почему бы просто не попросить ChatGPT?",
            answer: "Промпт нестабилен: модель скатывается в штампы. HomoText даёт повторяемый результат одной кнопкой.",
          },
          {
            question: "Что именно убирает HomoText?",
            answer: "ИИ-штампы («в современном мире», «важно отметить»), пассивный залог и монотонный ритм предложений.",
          },
          {
            question: "Сколько стоит?",
            answer: "5 бесплатных попыток при регистрации, дальше PRO 490 ₽/мес или пакеты токенов.",
          },
        ],
      },
      en: {
        h1: "HomoText instead of “write like a human” ChatGPT prompts",
        subtitle:
          "No matter how much you ask the model to avoid clichés, it drifts to average-internet lexicon. HomoText does it in one click.",
        metaTitle: "HomoText vs ChatGPT prompts (2026)",
        metaDescription:
          "Stop writing mega-prompts: HomoText removes AI clichés in one click, no manual editing.",
        cta: "Try free",
        jtbdHeading: "The “write like a human” prompt is unstable",
        jtbdText: [
          "However much you ask the model to avoid clichés, it still drifts to average-internet lexicon (“In today's world…”). Every time: a three-paragraph mega-prompt plus manual editing.",
          "HomoText is a built-in anti-cliché engine: one click in the browser saves 20 minutes of arguing with ChatGPT.",
        ],
        demoPlaceholder: "Paste ChatGPT text that sounds mechanical…",
        killbox: [
          { feature: "Stability", homotext: "Deterministic engine", competitor: "Different result every time" },
          { feature: "Time", homotext: "One click", competitor: "Mega-prompts + manual edits" },
          { feature: "Extension", homotext: "Chrome (browser)", competitor: "—" },
          { feature: "Price", homotext: "5 free + $9/month", competitor: "Depends on LLM plan" },
        ],
        faq: [
          {
            question: "Why not just ask ChatGPT?",
            answer: "Prompts are unstable: the model drifts to clichés. HomoText gives a repeatable result in one click.",
          },
          {
            question: "What exactly does HomoText remove?",
            answer: "AI clichés, passive voice and the monotonous sentence rhythm.",
          },
          {
            question: "How much does it cost?",
            answer: "5 free attempts at sign-up, then PRO at $9/month or token packs.",
          },
        ],
      },
      es: {
        h1: "HomoText en vez de prompts de “escribe como humano” en ChatGPT",
        subtitle:
          "Por mucho que pidas al modelo evitar clichés, se desvía al léxico medio de internet. HomoText lo hace en un clic.",
        metaTitle: "HomoText vs prompts de ChatGPT (2026)",
        metaDescription:
          "Deja de escribir mega-prompts: HomoText elimina clichés de IA en un clic, sin edición manual.",
        cta: "Probar gratis",
        jtbdHeading: "El prompt “escribe como humano” es inestable",
        jtbdText: [
          "Por mucho que pidas evitar clichés, el modelo se desvía al léxico medio de internet (“En el mundo actual…”). Cada vez: un mega-prompt de tres párrafos y edición manual.",
          "HomoText es un motor anti-clichés integrado: un clic en el navegador ahorra 20 minutos de discutir con ChatGPT.",
        ],
        demoPlaceholder: "Pega el texto de ChatGPT que suena mecánico…",
        killbox: [
          { feature: "Estabilidad", homotext: "Motor determinista", competitor: "Resultado distinto cada vez" },
          { feature: "Tiempo", homotext: "Un clic", competitor: "Mega-prompts + edición manual" },
          { feature: "Extensión", homotext: "Chrome (navegador)", competitor: "—" },
          { feature: "Precio", homotext: "5 gratis + $9/mes", competitor: "Según el plan de la LLM" },
        ],
        faq: [
          {
            question: "¿Por qué no pedírselo a ChatGPT?",
            answer: "Los prompts son inestables: el modelo se desvía a clichés. HomoText da un resultado repetible en un clic.",
          },
          {
            question: "¿Qué elimina exactamente HomoText?",
            answer: "Clichés de IA, voz pasiva y el ritmo monótono de frases.",
          },
          {
            question: "¿Cuánto cuesta?",
            answer: "5 intentos gratis al registrarse, luego PRO por $9/mes o paquetes de tokens.",
          },
        ],
      },
      pt: {
        h1: "HomoText em vez de prompts de “escreva como humano” no ChatGPT",
        subtitle:
          "Por mais que você peça ao modelo para evitar clichês, ele desvia para o léxico médio da internet. O HomoText faz isso em um clique.",
        metaTitle: "HomoText vs prompts do ChatGPT (2026)",
        metaDescription:
          "Pare de escrever mega-prompts: o HomoText remove clichês de IA em um clique, sem edição manual.",
        cta: "Testar grátis",
        jtbdHeading: "O prompt “escreva como humano” é instável",
        jtbdText: [
          "Por mais que você peça para evitar clichês, o modelo desvia para o léxico médio da internet (“No mundo atual…”). Toda vez: um mega-prompt de três parágrafos e edição manual.",
          "O HomoText é um motor anti-clichês embutido: um clique no navegador economiza 20 minutos de discussão com o ChatGPT.",
        ],
        demoPlaceholder: "Cole o texto do ChatGPT que soa mecânico…",
        killbox: [
          { feature: "Estabilidade", homotext: "Motor determinista", competitor: "Resultado diferente a cada vez" },
          { feature: "Tempo", homotext: "Um clique", competitor: "Mega-prompts + edição manual" },
          { feature: "Extensão", homotext: "Chrome (navegador)", competitor: "—" },
          { feature: "Preço", homotext: "5 grátis + $9/mês", competitor: "Depende do plano da LLM" },
        ],
        faq: [
          {
            question: "Por que não pedir direto ao ChatGPT?",
            answer: "Prompts são instáveis: o modelo desvia para clichês. O HomoText dá um resultado repetível em um clique.",
          },
          {
            question: "O que exatamente o HomoText remove?",
            answer: "Clichês de IA, voz passiva e o ritmo monótono das frases.",
          },
          {
            question: "Quanto custa?",
            answer: "5 tentativas grátis no cadastro, depois PRO por $9/mês ou pacotes de tokens.",
          },
        ],
      },
    },
  },
  {
    slug: "wordai",
    name: "WordAI",
    content: {
      ru: {
        h1: "HomoText — альтернатива WordAI для фрилансеров",
        subtitle:
          "WordAI — дорогой «спиннер» текста. HomoText — честная редактура с микро-чеками и бесплатным лимитом.",
        metaTitle: "HomoText vs WordAI: доступная редактура (2026)",
        metaDescription:
          "Аналог WordAI дешевле: 5 попыток бесплатно, PRO 490 ₽/мес и пакеты токенов от 290 ₽.",
        cta: "Попробовать бесплатно",
        jtbdHeading: "Спиннинг не заменяет редактуру",
        jtbdText: [
          "WordAI построен на «спиннинге» — переборе списков синонимов. Текст остаётся искусственным, а подписка стоит около $50 в месяц.",
          "HomoText перестраивает синтаксис и ритм, а экономика — под фрилансера: 5 попыток бесплатно, PRO 490 ₽/мес и пакеты токенов.",
        ],
        demoPlaceholder: "Вставьте текст, который WordAI «заспиннил»…",
        killbox: [
          { feature: "Цена", homotext: "490 ₽/мес + пакеты от 290 ₽", competitor: "≈$50/мес" },
          { feature: "Механика", homotext: "Синтаксис и ритм", competitor: "Спиннинг синонимов" },
          { feature: "Бесплатный лимит", homotext: "5 попыток при регистрации", competitor: "Нет" },
          { feature: "Расширение", homotext: "Chrome (браузер)", competitor: "—" },
        ],
        faq: [
          {
            question: "Чем HomoText отличается от WordAI?",
            answer: "WordAI — спиннер синонимов, HomoText — редактор синтаксиса и ритма. И дешевле.",
          },
          {
            question: "Есть ли бесплатный тариф?",
            answer: "Да, 5 бесплатных попыток при регистрации. Дальше — PRO 490 ₽/мес или пакеты токенов.",
          },
          {
            question: "Есть ли расширение?",
            answer: "Да, расширение для Chrome — обработка текста прямо в браузере.",
          },
        ],
      },
      en: {
        h1: "HomoText — a WordAI alternative for freelancers",
        subtitle:
          "WordAI is an expensive text spinner. HomoText is honest editing with micro-payments and a free tier.",
        metaTitle: "HomoText vs WordAI: affordable editing (2026)",
        metaDescription:
          "A cheaper WordAI alternative: 5 free attempts, PRO at $9/month and token packs from $5.",
        cta: "Try free",
        jtbdHeading: "Spinning is not editing",
        jtbdText: [
          "WordAI is built on spinning — rotating synonym lists. The text stays artificial, and the subscription costs about $50 a month.",
          "HomoText rewrites syntax and rhythm, with freelancer economics: 5 free attempts, PRO at $9/month and token packs.",
        ],
        demoPlaceholder: "Paste text that WordAI has spun…",
        killbox: [
          { feature: "Price", homotext: "$9/month + packs from $5", competitor: "≈$50/month" },
          { feature: "Mechanism", homotext: "Syntax and rhythm", competitor: "Synonym spinning" },
          { feature: "Free tier", homotext: "5 attempts at sign-up", competitor: "None" },
          { feature: "Extension", homotext: "Chrome (browser)", competitor: "—" },
        ],
        faq: [
          {
            question: "How is HomoText different from WordAI?",
            answer: "WordAI is a synonym spinner; HomoText is a syntax-and-rhythm editor. And cheaper.",
          },
          {
            question: "Is there a free plan?",
            answer: "Yes, 5 free attempts at sign-up. Then PRO at $9/month or token packs.",
          },
          {
            question: "Is there an extension?",
            answer: "Yes, a Chrome extension — process text right in the browser.",
          },
        ],
      },
      es: {
        h1: "HomoText — alternativa a WordAI para freelancers",
        subtitle:
          "WordAI es un costoso spinner de texto. HomoText es edición honesta con micro-pagos y nivel gratuito.",
        metaTitle: "HomoText vs WordAI: edición asequible (2026)",
        metaDescription:
          "Una alternativa a WordAI más barata: 5 intentos gratis, PRO por $9/mes y paquetes de tokens desde $5.",
        cta: "Probar gratis",
        jtbdHeading: "El spinning no es edición",
        jtbdText: [
          "WordAI se basa en spinning: rotar listas de sinónimos. El texto sigue siendo artificial y la suscripción cuesta unos $50 al mes.",
          "HomoText reescribe sintaxis y ritmo, con economía de freelancer: 5 intentos gratis, PRO por $9/mes y paquetes de tokens.",
        ],
        demoPlaceholder: "Pega el texto que WordAI ha “spineado”…",
        killbox: [
          { feature: "Precio", homotext: "$9/mes + paquetes desde $5", competitor: "≈$50/mes" },
          { feature: "Mecanismo", homotext: "Sintaxis y ritmo", competitor: "Spinning de sinónimos" },
          { feature: "Nivel gratuito", homotext: "5 intentos al registrarse", competitor: "Ninguno" },
          { feature: "Extensión", homotext: "Chrome (navegador)", competitor: "—" },
        ],
        faq: [
          {
            question: "¿En qué se diferencia HomoText de WordAI?",
            answer: "WordAI es un spinner de sinónimos; HomoText es un editor de sintaxis y ritmo. Y más barato.",
          },
          {
            question: "¿Hay plan gratuito?",
            answer: "Sí, 5 intentos gratis al registrarse. Luego PRO por $9/mes o paquetes de tokens.",
          },
          {
            question: "¿Tiene extensión?",
            answer: "Sí, extensión para Chrome: procesa el texto en el navegador.",
          },
        ],
      },
      pt: {
        h1: "HomoText — alternativa ao WordAI para freelancers",
        subtitle:
          "O WordAI é um spinner de texto caro. O HomoText é edição honesta com micro-pagamentos e nível gratuito.",
        metaTitle: "HomoText vs WordAI: edição acessível (2026)",
        metaDescription:
          "Uma alternativa ao WordAI mais barata: 5 tentativas grátis, PRO por $9/mês e pacotes de tokens desde $5.",
        cta: "Testar grátis",
        jtbdHeading: "Spinning não é edição",
        jtbdText: [
          "O WordAI se baseia em spinning: girar listas de sinônimos. O texto continua artificial e a assinatura custa cerca de $50 por mês.",
          "O HomoText reescreve sintaxe e ritmo, com economia de freelancer: 5 tentativas grátis, PRO por $9/mês e pacotes de tokens.",
        ],
        demoPlaceholder: "Cole o texto que o WordAI “spinnou”…",
        killbox: [
          { feature: "Preço", homotext: "$9/mês + pacotes desde $5", competitor: "≈$50/mês" },
          { feature: "Mecanismo", homotext: "Sintaxe e ritmo", competitor: "Spinning de sinônimos" },
          { feature: "Nível gratuito", homotext: "5 tentativas no cadastro", competitor: "Nenhum" },
          { feature: "Extensão", homotext: "Chrome (navegador)", competitor: "—" },
        ],
        faq: [
          {
            question: "Como o HomoText difere do WordAI?",
            answer: "O WordAI é um spinner de sinônimos; o HomoText é um editor de sintaxe e ritmo. E mais barato.",
          },
          {
            question: "Existe plano gratuito?",
            answer: "Sim, 5 tentativas grátis no cadastro. Depois PRO por $9/mês ou pacotes de tokens.",
          },
          {
            question: "Tem extensão?",
            answer: "Sim, extensão para Chrome: processa o texto no navegador.",
          },
        ],
      },
    },
  },
  {
    slug: "prostotext",
    name: "ProstoText",
    content: {
      ru: {
        h1: "HomoText — альтернатива ProstoText: 4 языка и 7 инструментов",
        subtitle:
          "ProstoText переписывает тексты на русском и считает оплату словами. HomoText работает на 4 языках, с 7 инструментами студии и общим балансом с ботом и расширением.",
        metaTitle: "HomoText vs ProstoText: сравнение сервисов очеловечивания (2026)",
        metaDescription:
          "ProstoText — хьюманайзер только для русского. HomoText — 4 языка, 7 инструментов, PRO 490 ₽/мес и 5 бесплатных попыток.",
        cta: "Попробовать бесплатно",
        jtbdHeading: "Очеловечивание — не только для русского",
        jtbdText: [
          "ProstoText создан под русский язык: переписывает текст, убирая шаблоны, и считает оплату словами. Для английского, испанского или португальского он не подходит.",
          "HomoText перестраивает синтаксис и ритм на 4 языках и даёт 7 инструментов в одной студии — от очеловечивания до грамматики.",
        ],
        demoPlaceholder: "Вставьте текст, который нужно очеловечить (до 1000 символов)...",
        killbox: [
          { feature: "Языки", homotext: "RU + EN/ES/PT", competitor: "Только русский" },
          { feature: "Инструменты", homotext: "7 в одной студии", competitor: "Хьюманайзер + детектор" },
          { feature: "Оплата", homotext: "Токены, PRO 490 ₽/мес", competitor: "Слова, от 149 ₽ за 5 000 слов" },
          { feature: "Бесплатно", homotext: "5 попыток при регистрации", competitor: "1 текст до 300 слов" },
          { feature: "Доступ", homotext: "Расширение Chrome + бот", competitor: "Загрузка .docx" },
        ],
        faq: [
          {
            question: "Чем HomoText отличается от ProstoText?",
            answer: "ProstoText — хьюманайзер только для русского с оплатой словами. HomoText — 4 языка, 7 инструментов, оплата токенами и общий баланс с ботом и расширением.",
          },
          {
            question: "Что выгоднее — токены или слова?",
            answer: "У нас ~1 токен на символ: 100 000 токенов ≈ 30 обработок по 3 000 знаков. У ProstoText — слова: 5 000 слов за 149 ₽. Для больших текстов сравнивайте по объёму.",
          },
          {
            question: "Можно ли очеловечить текст на английском?",
            answer: "В HomoText — да, на русском, английском, испанском и португальском. ProstoText работает только с русским.",
          },
        ],
      },
      en: {
        h1: "HomoText — a ProstoText alternative that works in 4 languages",
        subtitle:
          "ProstoText humanizes Russian text and bills by word. HomoText works in Russian, English, Spanish and Portuguese, with 7 studio tools and a shared balance across bot and extension.",
        metaTitle: "HomoText vs ProstoText: multilingual humanizer comparison (2026)",
        metaDescription:
          "ProstoText is Russian-only and bills by word. HomoText humanizes in 4 languages with 7 tools, PRO $9/month and 5 free runs.",
        cta: "Try free",
        jtbdHeading: "Humanization beyond Russian",
        jtbdText: [
          "ProstoText is built for Russian and bills by word count. For English, Spanish or Portuguese text it isn't an option.",
          "HomoText rewrites syntax and rhythm in four languages and gives you seven tools in one studio — from humanizing to grammar.",
        ],
        demoPlaceholder: "Paste the text you want to humanize (up to 1,000 characters)...",
        killbox: [
          { feature: "Languages", homotext: "RU + EN/ES/PT", competitor: "Russian only" },
          { feature: "Tools", homotext: "7 in one studio", competitor: "Humanizer + detector" },
          { feature: "Billing", homotext: "Tokens, PRO $9/month", competitor: "Words, RU payment" },
          { feature: "Free tier", homotext: "5 runs at sign-up", competitor: "1 text up to 300 words" },
          { feature: "Extras", homotext: "Chrome extension + bot", competitor: ".docx upload" },
        ],
        faq: [
          {
            question: "How is HomoText different from ProstoText?",
            answer: "ProstoText is a Russian-only humanizer billed by word. HomoText works in four languages with seven tools, token billing and a shared balance.",
          },
          {
            question: "Tokens or words — which is cheaper?",
            answer: "We charge about 1 token per character: 100,000 tokens ≈ 30 runs on a 3,000-character text. ProstoText bills by word. Compare by volume for long texts.",
          },
          {
            question: "Can I humanize English text?",
            answer: "Yes — HomoText works in Russian, English, Spanish and Portuguese. ProstoText handles Russian only.",
          },
        ],
      },
      es: {
        h1: "HomoText — alternativa a ProstoText en 4 idiomas",
        subtitle:
          "ProstoText humaniza texto en ruso y cobra por palabras. HomoText trabaja en ruso, inglés, español y portugués, con 7 herramientas y saldo compartido con bot y extensión.",
        metaTitle: "HomoText vs ProstoText: comparación de humanizadores (2026)",
        metaDescription:
          "ProstoText solo funciona en ruso y cobra por palabras. HomoText humaniza en 4 idiomas con 7 herramientas, PRO $9/mes y 5 pasadas gratis.",
        cta: "Probar gratis",
        jtbdHeading: "Humanización más allá del ruso",
        jtbdText: [
          "ProstoText está pensado para el ruso y cobra por número de palabras. Para texto en inglés, español o portugués no es una opción.",
          "HomoText reescribe sintaxis y ritmo en cuatro idiomas y ofrece siete herramientas en un mismo estudio.",
        ],
        demoPlaceholder: "Pega el texto que quieres humanizar (hasta 1.000 caracteres)...",
        killbox: [
          { feature: "Idiomas", homotext: "RU + EN/ES/PT", competitor: "Solo ruso" },
          { feature: "Herramientas", homotext: "7 en un estudio", competitor: "Humanizador + detector" },
          { feature: "Facturación", homotext: "Tokens, PRO $9/mes", competitor: "Palabras, pago RU" },
          { feature: "Nivel gratis", homotext: "5 pasadas al registrarse", competitor: "1 texto de hasta 300 palabras" },
          { feature: "Extras", homotext: "Extensión Chrome + bot", competitor: "Subida de .docx" },
        ],
        faq: [
          {
            question: "¿En qué se diferencia HomoText de ProstoText?",
            answer: "ProstoText es un humanizador solo en ruso que cobra por palabras. HomoText trabaja en cuatro idiomas con siete herramientas y facturación por tokens.",
          },
          {
            question: "¿Qué conviene más, tokens o palabras?",
            answer: "Cobramos ~1 token por carácter: 100 000 tokens ≈ 30 pasadas sobre un texto de 3 000 caracteres. ProstoText cobra por palabras. Compara por volumen.",
          },
          {
            question: "¿Puedo humanizar texto en inglés?",
            answer: "Sí — HomoText funciona en ruso, inglés, español y portugués. ProstoText solo maneja ruso.",
          },
        ],
      },
      pt: {
        h1: "HomoText — alternativa ao ProstoText em 4 idiomas",
        subtitle:
          "O ProstoText humaniza texto em russo e cobra por palavras. O HomoText trabalha em russo, inglês, espanhol e português, com 7 ferramentas e saldo compartilhado.",
        metaTitle: "HomoText vs ProstoText: comparação de humanizadores (2026)",
        metaDescription:
          "O ProstoText só funciona em russo e cobra por palavras. O HomoText humaniza em 4 idiomas com 7 ferramentas, PRO $9/mês e 5 execuções grátis.",
        cta: "Testar grátis",
        jtbdHeading: "Humanização além do russo",
        jtbdText: [
          "O ProstoText foi feito para o russo e cobra por número de palavras. Para texto em inglês, espanhol ou português ele não é uma opção.",
          "O HomoText reescreve sintaxe e ritmo em quatro idiomas e oferece sete ferramentas em um só estúdio.",
        ],
        demoPlaceholder: "Cole o texto que quer humanizar (até 1.000 caracteres)...",
        killbox: [
          { feature: "Idiomas", homotext: "RU + EN/ES/PT", competitor: "Só russo" },
          { feature: "Ferramentas", homotext: "7 em um estúdio", competitor: "Humanizador + detector" },
          { feature: "Cobrança", homotext: "Tokens, PRO $9/mês", competitor: "Palavras, pagamento RU" },
          { feature: "Nível grátis", homotext: "5 execuções no cadastro", competitor: "1 texto de até 300 palavras" },
          { feature: "Extras", homotext: "Extensão Chrome + bot", competitor: "Upload de .docx" },
        ],
        faq: [
          {
            question: "Como o HomoText difere do ProstoText?",
            answer: "O ProstoText é um humanizador só em russo que cobra por palavras. O HomoText trabalha em quatro idiomas com sete ferramentas e cobrança por tokens.",
          },
          {
            question: "O que compensa mais, tokens ou palavras?",
            answer: "Cobramos ~1 token por caractere: 100.000 tokens ≈ 30 execuções em um texto de 3.000 caracteres. O ProstoText cobra por palavras. Compare pelo volume.",
          },
          {
            question: "Posso humanizar texto em inglês?",
            answer: "Sim — o HomoText funciona em russo, inglês, espanhol e português. O ProstoText só lida com russo.",
          },
        ],
      },
    },
  },
]

export function getCompetitor(slug: string): Competitor | undefined {
  return COMPETITORS.find((c) => c.slug === slug)
}

/** Слаги сравнений для футера: базовый набор + для ru — RU-специфичные. */
export function footerAlternativeSlugs(locale: Locale): string[] {
  const base = ["quillbot", "stealthwriter", "wordai"]
  return locale === "ru"
    ? [...base, "killer-antiplagiat", "retext-ai", "prostotext"]
    : base
}
