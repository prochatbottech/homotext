import type { Dictionary } from "../index"

/** English. Типизирован по русскому словарю — пропущенный ключ ломает сборку. */
const en: Dictionary = {
  // ─── Page metadata ──────────────────────────────────────────────────────
  "meta.title": "Humanize AI Text Online — Rewrite AI Text to Human | HomoText",
  "meta.description":
    "Humanize ChatGPT text and bypass AI detection in one click — the output reads human.",
  "meta.privacy.title": "Privacy Policy — HomoText",
  "meta.privacy.description":
    "Privacy policy of the HomoText service and its Chrome browser extension",
  "meta.oferta.title": "Terms of Service — HomoText",
  "meta.oferta.description": "Terms of service for the HomoText service",
  "meta.requisites.title": "Company Details — HomoText",
  "meta.requisites.description": "Company details of HomoText — AI Text Humanizer",
  "meta.partner.title": "Affiliate Program — HomoText",
  "meta.partner.description":
    "Refer friends and earn with the HomoText affiliate program: 20% from referrals and 10% from the second level.",

  // ─── Common / header ────────────────────────────────────────────────────
  "header.partners": "Partners",
  "header.blog": "Blog",
  "header.admin": "Admin",
  "header.themeToggle": "Toggle theme",
  "header.avatarAlt": "Avatar",
  "header.login": "Sign in",
  "header.account": "Account",
  "header.close": "Close",
  "header.language": "Interface language",

  // ─── Landing ────────────────────────────────────────────────────────────
  "landing.badge": "AI Text Humanizer",
  "landing.h1": "Make AI text sound human",
  "landing.title1": "ChatGPT wrote it.",
  "landing.title2": "You fixed it.",
  "landing.title3": "{brand} does it for you.",
  "landing.subtitle":
    "Humanize AI text online: no more “in today's landscape” or “unlock your potential” — natural writing, free of clichés and repetitive phrasing, that keeps your meaning.",
  "landing.pricingLine1": "Humanize AI text — your first 5 runs free.",
  "landing.pricingPrice": "{price}/month",
  "landing.pricingTail": " — 100,000 tokens, and unused tokens carry over.",
  "landing.tokenNote":
    "Billing follows text volume: about 1 token per character. 100,000 tokens is roughly 30 runs on a 3,000-character text. Rewrite AI text to human free — up to 1,500 characters per run, after signing in via Telegram or Google.",

  // ─── FAQ (visible block and FAQPage markup) ─────────────────────────────
  "faq.title": "Frequently asked questions",
  "faq.1.q": "How does the AI text humanizer work?",
  "faq.1.a":
    "The service sends your text to the DeepSeek V4 Pro model and rewrites it so the typical AI patterns disappear: clichés like “in today's landscape”, repetitive connectives and an unnaturally even rhythm. The meaning and facts stay — only the delivery changes.",
  "faq.2.q": "Does HomoText bypass AI detectors and plagiarism checks?",
  "faq.2.a":
    "Yes. We remove exactly the signals that detectors (GPTZero, Originality.ai, Turnitin, Copyleaks) and Google's Helpful Content system use to tell machine text from human: template constructions, predictable wording and overly smooth transitions. After rewriting, the text is checked for naturalness.",
  "faq.3.q": "How much does it cost, and is there a free trial?",
  "faq.3.a":
    "The first 5 runs are free after sign-up — up to 1,500 characters each. After that, the Pro plan gives 100,000 tokens per month: unused tokens carry over, and you can top up with extra packs.",
  "faq.4.q": "What are tokens, and how many does a text need?",
  "faq.4.a":
    "A token is the unit of text volume used for billing. On average, about 1 token per character: a 3,000-character text costs roughly 3,000 tokens. So 100,000 tokens is about 30 runs.",
  "faq.5.q": "Which languages does HomoText support?",
  "faq.5.a":
    "The interface and processing are available in Russian, English, Spanish and Portuguese. You can work in the browser (Chrome, Edge, Brave) and in the Telegram bot @homotext_ai_bot — with a shared token balance.",

  // ─── Footer ─────────────────────────────────────────────────────────────
  "footer.partners": "Partners",
  "footer.requisites": "Legal details",
  "footer.oferta": "Terms",
  "footer.privacy": "Privacy",

  // ─── Cookie ─────────────────────────────────────────────────────────────
  "cookie.aria": "Cookie consent",
  "cookie.text":
    "We use cookies to run the site, plus anonymised Google Analytics statistics to see what to improve. Without consent, analytics runs without cookies — no feature of the site is blocked.",
  "cookie.accept": "Accept",
  "cookie.decline": "Decline",
  "cookie.more": "Learn more",

  // ─── Before / after examples ────────────────────────────────────────────
  "examples.title": "Before and after",
  "examples.subtitle": "On the left — what the model writes. On the right — how a person reads it.",
  "examples.aiLabel": "AI text",
  "examples.humanLabel": "Human text",
  "examples.note":
    "The first example comes from the product docs; the others are typical rewrites. You can try your own text in the demo below.",
  "examples.1.label": "Business email",
  "examples.1.before":
    "In today's fast-paced business landscape, leveraging innovative AI solutions is a game-changer for organizations seeking to unlock their full potential.",
  "examples.1.after":
    "AI moves fast. Most people can't keep up. Here's what actually works... been there, done that.",
  "examples.2.label": "Client email",
  "examples.2.before":
    "Dear customer, in today's rapidly evolving business world it is essential to adopt innovative solutions in order to optimise your processes and achieve maximum efficiency.",
  "examples.2.after":
    "Hi! Your processes can move faster — but not with just any tool. I looked at how your funnel is built. There are a couple of spots where you lose time every single day.",
  "examples.3.label": "Academic text",
  "examples.3.before":
    "Within the framework of this study it is necessary to note that digital transformation constitutes a key factor exerting a substantial influence on the development of modern organisations.",
  "examples.3.after":
    "Digital transformation really does change companies. But it only pays off where the processes are already in order — otherwise you get expensive automation of chaos. I'll explain why below.",

  // ─── Humanize demo ──────────────────────────────────────────────────────
  "demo.aiLabel": "AI text",
  "demo.placeholder": "In today's fast-paced business landscape, leveraging AI...",
  "demo.styleLabel": "Style",
  "demo.style.infostyle": "Infostyle (strict)",
  "demo.style.commercial": "Commercial / Sales",
  "demo.style.business": "Business email",
  "demo.style.seo": "SEO article",
  "demo.style.youth": "Gen Z",
  "demo.style.school": "School",
  "demo.style.student": "Student",
  "demo.style.academic": "Academic",
  "demo.style.comments": "Comments",
  "demo.disciplineLabel": "Discipline",
  "demo.disciplineAuto": "Auto (detect)",
  "discipline.law": "Law",
  "discipline.economics": "Economics",
  "discipline.tech_it": "IT / engineering",
  "discipline.medicine": "Medicine",
  "discipline.humanities": "Humanities",
  "discipline.natural_sciences": "Natural sciences",
  "demo.instructionLabel": "Custom instruction",
  "demo.instructionPlaceholder":
    "E.g. make it drier, cut the corporate jargon, keep my tone…",
  "demo.submit": "Humanize",
  "demo.submitting": "Humanizing…",
  "demo.stage1": "Analysing the text…",
  "demo.stage2": "Rewriting…",
  "demo.stage3": "Checking it sounds natural…",
  "demo.elapsed": "{n}s elapsed",
  "demo.error": "Could not process the text",
  "demo.tokensUsed": "{n} tokens used",
  "demo.balance": "balance {n}",
  "demo.freeLeft": "free runs left: {n}",
  "demo.humanLabel": "Human text",
  "demo.preview": "Formatted",
  "demo.raw": "Markdown",
  "demo.hintPreview": "copies with formatting",
  "demo.hintRaw": "editable",
  "demo.copy": "Copy the result",
  "demo.copied": "Copied",
  "demo.teaserTitle": "Your text is ready!",
  "demo.teaserHint":
    "Sign up to see the full text. After signing in via Telegram or Google you get 5 free runs as a gift.",
  "demo.teaserButton": "Sign up",
  "demo.limitHint": "Up to {n} characters per run.",
  "demo.freeLimitHint": "Free runs left: {left}. Up to {n} characters per run.",
  "demo.freeRequiresLogin": "Free runs unlock after you link Telegram or Google in your account.",

  // ─── Pricing ────────────────────────────────────────────────────────────
  // ─── Partner program (page) ─────────────────────────────────────────────
  "partner.title": "Partner program",
  "partner.soon": "Soon",
  "partner.soonText":
    "The program will open for international users soon — we're setting up reward payouts.",
  "partner.backHome": "Back home",

  "pricing.badge": "Subscription",
  "pricing.period": "month",
  "pricing.timeSaved": "🔥 Saves 15+ hours of manual editing per month",
  "pricing.teamButton": "For teams and agencies",
  "pricing.teamTitle": "Team plan (Early access)",
  "pricing.teamText": "A shared workspace for editors and writers. Leave a request to get special terms for your agency.",
  "pricing.teamCta": "Request via Telegram",
  "alternatives.compareTitle": "Comparison: HomoText vs {name}",
  "alternatives.colFeature": "Feature",
  "alternatives.more": "Other comparisons",
  "paywall.title": "Free attempts used up",
  "paywall.stop": "Your text is still synthetic. You can't send it to a client like this — the AI markers show in the first paragraph.",
  "paywall.value1": "Break the machine-even sentence rhythm",
  "paywall.value2": "Remove clichés («in today's world», «it's worth noting»)",
  "paywall.value3": "Return a natural human voice to the text",
  "paywall.once": "One-time, no auto-renewal",
  "paywall.best": "Best value",
  "paywall.tokens": "tokens",
  "paywall.note": "Pay by card",
  "paywall.allTools": "All 7 studio tools",
  "paywall.timeSaved": "Saves 15+ hours of manual editing per month",
  "footer.engine": "Anti-pattern syntax engine",
  "footer.alternatives": "Alternatives",
  "alternatives.title": "HomoText vs competitors",
  "alternatives.subtitle": "Honest comparisons of AI humanizer tools: pick the one that fits your workflow.",
  "seo.operatingSystem": "Web, Chrome, Edge, Brave",
  "pricing.pack.pro": "Pro subscription",
  "pricing.pack.month": "Monthly access",
  "pricing.pack.s": "Top-up S",
  "pricing.pack.m": "Top-up M",
  "pricing.pack.l": "Top-up L",
  "pricing.tokensPerMonth": "{n} tokens per month",
  "pricing.whatIsToken": "What is a token?",
  "pricing.tokenExplainer":
    "A token is the unit of text volume we bill by. Both the source text and the result are charged: 3,000 characters ≈ 3,000 tokens. So {n} tokens is about 30 runs on a 3,000-character text.",
  "pricing.feature1": "{n} tokens/month — unused tokens carry over",
  "pricing.feature2": "Anti-pattern syntax engine (removes AI clichés & robotic rhythm)",
  "pricing.feature3":
    "Chrome extension (works in Chrome, Edge, Brave) — shared account with the site",
  "pricing.feature4": "Telegram bot @homotext_ai_bot — same token balance",
  "pricing.feature5": "Cancel any time",
  "pricing.subscribe": "Subscribe — {price}/{period}",
  "pricing.more": "Need more tokens? Add a top-up pack:",
  "pricing.refDiscount": "−20% on top-up packs via your referral link",
  "pricing.tokens": "{n} tokens",
  "pricing.loginToPay": "Sign in to your account to pay",
  "pricing.paymentNote":
    "Payment via Robokassa. We accept Visa and Mastercard. One-off payment for 30 days of access — no auto-renewal.",

  // ─── Subscription management ────────────────────────────────────────────
  "sub.title": "Subscription",
  "sub.status": "Status",
  "sub.active": "Active",
  "sub.activeUntil": "Active until {date}",
  "sub.expired": "Expired",
  "sub.none": "No subscription",
  "sub.expires": "Valid until",
  "sub.limit": "Plan allowance",
  "sub.limitValue": "{n} tokens per month",
  "sub.spent": "Used",
  "sub.remaining": "Remaining",
  "sub.renew": "Auto-renewal",
  "sub.renewOn": "on",
  "sub.renewOff":
    "Auto-renewal is off — access and tokens stay until the end of the paid period.",
  "sub.unsubscribe": "Cancel subscription",
  "sub.unsubscribing": "Cancelling…",
  "sub.confirm":
    "Cancel the subscription? It will not renew, but access and tokens stay until the end of the paid period.",
  "sub.cancelled":
    "Subscription cancelled. Access stays until the end of the paid period.",
  "sub.cancelFailed": "Could not cancel the subscription",

  // ─── Payment modal ──────────────────────────────────────────────────────
  "pay.title": "Confirm payment",
  "pay.subtitle": "Payment will open on the provider's secure page.",
  "pay.tokens": "Tokens",
  "pay.method": "Payment method",
  "pay.methodValue": "Card",
  "pay.recurringNote":
    "The subscription renews monthly and you can cancel any time. Unused tokens carry over.",
  "pay.onceNote":
    "One-off payment. Tokens are credited right after payment and never expire.",
  "pay.tokenRate": "3,000 characters ≈ 3,000 tokens.",
  "pay.cancel": "Cancel",
  "pay.creating": "Creating payment…",
  "pay.goToPay": "Go to payment · {price}",
  "pay.createFailed": "Could not create the payment",
  "pay.processing": "Processing your payment",
  "pay.processingHint":
    "This usually takes a few seconds. Don't close the page — your tokens will be credited automatically.",
  "pay.done": "Payment complete, tokens credited",
  "pay.credited": "+{n} tokens",
  "pay.currentBalance": "Current balance: {n}",
  "pay.pending": "The payment is still being processed",
  "pay.pendingHint":
    "If you were charged, the tokens will arrive within a couple of minutes. You can refresh the status or come back later — the balance is in your account.",
  "pay.refresh": "Refresh status",
  "pay.guest": "Sign in to see your balance",
  "pay.guestHint":
    "If you already paid, sign in the same way as before — your tokens will be there.",
  "pay.backHome": "← Back to home",
  "pay.failed": "Payment not completed",
  "pay.failedHint":
    "The payment failed or was cancelled. You have not been charged — you can try again.",

  // ─── Account and sign-in ────────────────────────────────────────────────
  "account.tab.login": "Sign in",
  "account.tab.register": "Sign up",
  "account.tab.profile": "Profile",
  "account.emailPlaceholder": "Email",
  "account.passwordPlaceholder": "Password (min. 6 characters)",
  "account.signIn": "Sign in",
  "account.signUp": "Create account",
  "account.or": "or",
  "account.confirm": "Confirm",
  "account.resend": "Send the code again",
  "account.codePrompt": "Enter the 6-digit code we sent to {email}",
  "account.codeSent": "A confirmation code has been emailed to you",
  "account.codeResent": "The code has been sent again",
  "account.enterCode": "Enter the code from the email or request a new one",
  "account.notFound": "No account found — please sign up",
  "account.popupBlocked":
    "Your browser blocked the sign-in window. Allow pop-ups for this site.",
  "account.error": "Something went wrong",
  "account.defaultName": "User",
  "account.uploading": "Uploading…",
  "account.uploadAvatar": "Upload avatar",
  "account.avatarFailed": "Could not upload the avatar",
  "account.tgLinked": "✓ Telegram linked — balance shared with the bot",
  "account.tgPrompt": "Link Telegram to share your balance with @{bot}:",
  "account.tgLink": "Link Telegram",
  "account.yandex": "Yandex",
  "account.yandexLinked": "✓ Yandex linked",
  "account.yandexPrompt": "Link Yandex to sign in with one click:",
  "account.yandexLink": "Link Yandex",
  "account.google": "Google",
  "account.googleLinked": "✓ Google linked",
  "account.googlePrompt": "Link Google to sign in with one click:",
  "account.googleLink": "Link Google",
  "account.apiKey.title": "API key (MCP)",
  "account.apiKey.hint":
    "For external tools and MCP: paste the key into Claude, Cursor or MiMoCode config.",
  "account.apiKey.none": "No key created.",
  "account.apiKey.shownOnce":
    "Shown once — copy it now. Afterwards you'll only see a masked prefix.",
  "account.apiKey.create": "Create key",
  "account.apiKey.rotate": "Regenerate key",
  "account.apiKey.delete": "Delete",
  "account.affiliate": "Partner programme",
  "account.copy": "Copy",
  "account.referrals": "Referrals: {l1} (+ {l2} in tier 2)",
  "account.earned": "Earned: {earned}₽ · payable: {unpaid}₽",
  "account.affiliateNote":
    "Share your link — earn 20% of a referral's purchases and 10% of their referrals' purchases.",
  "account.openPartner": "Open the partner dashboard →",
  "account.topUp": "Top up tokens",
  "account.topUpTitle": "Token packs",
  "account.logout": "Sign out",

  // ─── Yandex sign-in (popup page) ────────────────────────────────────────
  "auth.preparing": "Preparing…",
  "auth.statusLogin": "Signing you in…",
  "auth.statusRegister": "Creating your account…",
  "auth.statusLink": "Linking Yandex…",
  "auth.title": "Yandex sign-in — confirm in the window that just opened",
  "auth.stateFailed": "The state check failed. Please try signing in again.",
  "auth.loginFirst": "Please sign in first",
  "auth.yandexFailed": "Could not sign in with Yandex",
  "auth.googleTitle": "Sign in with Google — confirm in the opened window",
  "auth.googleFailed": "Could not sign in with Google",
  "auth.statusLinkGoogle": "Linking Google…",
  "auth.done": "Done! Taking you back…",
  "auth.extDone": "Done! Head back to the extension — you're signed in.",
  "auth.error": "Sign-in error",
  "auth.backHome": "← Back to home",

  // ─── Telegram: sign-in and linking ──────────────────────────────────────
  "tg.badData": "Invalid authorisation data",
  "tg.signingIn": "Signing you in…",
  "tg.error": "Sign-in error",
  "tg.doneClose": "Done! You can close this window.",
  "tg.done": "Done! Taking you back…",
  "tg.title": "Telegram sign-in — confirm in the window that just opened",
  "tg.button": "Sign in with Telegram",
  "tg.linkTitle": "Link Telegram so your balance is shared with the bot",
  "tg.linking": "Linking…",
  "tg.linkFailed": "Linking failed",
  "tg.linked": "Telegram linked! Taking you back…",

  // ─── Students cluster (/students) ───────────────────────────────────────
  "meta.students.title":
    "Bypass Turnitin & GPTZero AI Detection — Raise Thesis Originality | HomoText",
  "meta.students.description":
    "How to get past Turnitin and GPTZero AI detection in your coursework or thesis? HomoText strips AI markers and lifts originality above 90% in one click.",

  "students.h1": "How to bypass AI detection in 2026 with neural text humanization",
  "students.subtitle":
    "We lift the originality of coursework, theses and essays above 90% in a single click. We strip ChatGPT's “watermarks”. No hidden characters, no letter swaps — only deep semantic rewriting.",
  "students.demoPlaceholder":
    "Paste the introduction of your coursework or essay (up to 1000 characters)...",

  "students.pain.title": "Why synonym swapping and hidden text no longer work",
  "students.pain.text":
    "Modern academic systems use paraphrase detection and cross-institution databases (Turnitin, SafeAssign, Copyleaks, GPTZero). Their algorithms recognise the templated style of ChatGPT and cheap synonymising. Swap a few words or paste invisible characters and your document gets flagged as “suspicious” — the teacher rejects it.",
  "students.pain.conclusion":
    "The only way through is to change sentence structure, rhythm and style the way a real student would write.",

  "students.solution.title": "The AI-detector killer: how we raise thesis originality",
  "students.solution.1.title": "Humanize AI algorithm",
  "students.solution.1.text":
    "We don't just replace words — we rebuild the logic of paragraphs. The system gets past Turnitin and GPTZero detectors and the AI-paraphrase module.",
  "students.solution.2.title": "Student style",
  "students.solution.2.text":
    "The text stays academic but loses the “robotic” feel — filler, bureaucratese and repetition typical of language models.",
  "students.solution.3.title": "Privacy",
  "students.solution.3.text":
    "We never publish your coursework. Your text never ends up in another university's database.",
  "students.solution.4.title": "Instant result",
  "students.solution.4.text":
    "Humanizing AI text takes about 15 seconds. Forget sleepless nights of manual rewriting.",

  "students.reviews.title": "They already passed their exams with HomoText",
  "students.review1.text":
    "“I generated my thesis in Claude, the professor checked it — 32% originality. I ran it through this humanizer and got 88%. Passed the review board, thank you!”",
  "students.review1.author": "Alex, 4th year",
  "students.review2.text":
    "“I was trying to figure out how to hide that the text was written by AI. Ordinary paraphrasers produced nonsense. HomoText really rewrote it like a human — I got an A on my coursework.”",
  "students.review2.author": "Maria, university student",

  "students.faq.title": "Frequently asked questions about passing AI checks",
  "students.faq.1.q": "Will the official detector let my text through?",
  "students.faq.1.a":
    "Yes. Our algorithm is tuned specifically to get past AI-paraphrase detection. The text is recognised as human-written and the document keeps a “clean” status.",
  "students.faq.2.q": "Will the meaning of my coursework or thesis change?",
  "students.faq.2.a":
    "No. HomoText preserves the facts, terminology and core meaning. Only the rhythm and sentence structure change, to raise originality.",
  "students.faq.3.q": "Will my formatting be preserved?",
  "students.faq.3.a":
    "You paste plain text without formatting. After humanizing, paste it back into your Word document so the original styles and fonts are kept.",

  "students.cta.title": "Ready to raise your originality score?",
  "students.cta.text":
    "Sign up now and get free limits to test the ChatGPT anti-detector on your own work.",
  "students.cta.button": "Start for free",
  "students.backHome": "← Back to home",
  "footer.students": "For students",

  // ─── SEO & copywriters cluster (/seo-copywriting) ───────────────────────
  "meta.seo.title": "Humanize AI content for SEO — remove AI traces from text | HomoText",
  "meta.seo.description":
    "AI text humanizer for SEO specialists and copywriters. Make AI content undetectable, cut keyword density and protect your site from Google's Helpful Content signals.",

  "seo.h1": "How to remove AI traces from text and protect your site from filters",
  "seo.subtitle":
    "Remove AI traces from text online: we strip the watermarks of ChatGPT and Claude and make copy read naturally, without filler or keyword spam — content Google's algorithms reward.",
  "seo.demoPlaceholder":
    "Paste your generated SEO article or post (up to 1000 characters)...",

  "seo.pain.title": "Why search engines and clients reject raw ChatGPT output",
  "seo.pain.text":
    "Language models write with high predictability (low perplexity) and an even rhythm (low burstiness). Google's Helpful Content system and spam classifiers pick those patterns up and demote the page. Freelance clients meanwhile run AI detectors (Originality.ai, Copyleaks, GPTZero, Turnitin) and refuse to pay for robotic copy full of filler and keyword repetition.",

  "seo.table.title": "The difference algorithms can see",
  "seo.table.col1": "Metric",
  "seo.table.col2": "Raw ChatGPT",
  "seo.table.col3": "HomoText",
  "seo.table.r1.name": "Style and rhythm",
  "seo.table.r1.bad": "Templated phrases, sentences of identical length",
  "seo.table.r1.good": "Varied rhythm, natural phrasing, human cadence",
  "seo.table.r2.name": "AI detectors",
  "seo.table.r2.bad": "90–100% AI probability",
  "seo.table.r2.good": "0–10% AI probability — reads as human",
  "seo.table.r3.name": "Filler and keyword density",
  "seo.table.r3.bad": "Piles of lead-ins (“It is important to note…”, “In conclusion…”)",
  "seo.table.r3.good": "Lean copy, LSI vocabulary, intent-first",
  "seo.table.r4.name": "SEO filter risk",
  "seo.table.r4.bad": "Critical",
  "seo.table.r4.good": "None",

  "seo.cards.title": "A text humanizer built for professionals",
  "seo.cards.1.title": "Hide AI in your writing — keep your keywords",
  "seo.cards.1.text":
    "We don't wreck your semantics. The algorithm handles commercial and informational keywords carefully and rewrites only the wording around them.",
  "seo.cards.2.title": "Scales with you",
  "seo.cards.2.text":
    "Built for site networks and bulk article production, where deadlines and volume matter.",
  "seo.cards.3.title": "Passes Copyleaks and Originality.ai",
  "seo.cards.3.text":
    "We cut academic keyword density and remove stylistic clichés.",

  "seo.reviews.title": "Webmaster case studies",
  "seo.review1.text":
    "“I built a network of 10 sites on GPT-4 content. A month later 7 of them landed in Yandex's low-value pages filter. I ran the remaining 3 through HomoText — traffic went up, no filters.”",
  "seo.review1.author": "Ilya, SEO Team Lead",
  "seo.review2.text":
    "“Clients started demanding AI checks in Originality.ai. I was sick of rewriting by hand. This saves me hours: paste it, 15 seconds, the text is alive.”",
  "seo.review2.author": "Elena, commercial copywriter",

  "seo.faq.title": "Webmaster FAQ",
  "seo.faq.1.q": "Will humanizing affect keyword density?",
  "seo.faq.1.a":
    "The core semantics stay. HomoText focuses on rebuilding syntax and replacing lead-in constructions. Rewrite AI text without AI traces and check the result in your SEO analyser before publishing.",
  "seo.faq.2.q": "Does the text pass Originality.ai and other strict detectors?",
  "seo.faq.2.a":
    "Yes. The algorithm is tuned to get past modern anti-AI detectors by raising the entropy — the unpredictability — of the text.",
  "seo.faq.3.q": "Do you offer an API for bulk processing?",
  "seo.faq.3.a":
    "There is no public API yet: processing runs through the website, the Telegram bot and the Chrome extension. If you need industrial volumes, message @homotext_support and we'll discuss access.",

  "seo.cta.title": "Protect your content from filters",
  "seo.cta.text":
    "Sign up and get your first limits for free. An AI detector remover built for SEO: humanize your text and run it through any detector.",
  "seo.cta.button": "Get started",
  "seo.backHome": "← Back to home",
  "footer.seo": "For SEO & copywriters",

  // ─── ChatGPT anti-detector cluster (/chatgpt-bypass) ────────────────────
  "meta.bypass.title":
    "ChatGPT AI text humanizer — remove AI watermarks & bypass ZeroGPT | HomoText",
  "meta.bypass.description":
    "Tired of the ChatGPT style? Humanize ChatGPT text: HomoText strips the filler and the machine fingerprint, so it reads like a human wrote it.",

  "bypass.h1": "Humanize ChatGPT text — make it sound human",
  "bypass.subtitle":
    "Convert ChatGPT text to human: out go the AI tells, the stock phrases and the predictable sentence structure of OpenAI and Anthropic models.",
  "bypass.demoPlaceholder":
    "Paste a reply from ChatGPT or Claude (up to 1000 characters)...",

  "bypass.pain.title": "Why AI text is so easy to spot",
  "bypass.pain.text":
    "Modern models such as GPT-4o or Claude 3.5 Sonnet write correctly but algorithmically. They reuse the same lead-ins (“It is important to note…”, “In conclusion…”), keep sentences the same length and show low lexical entropy. Model vendors also embed invisible statistical watermarks in word choice. Any detector — ZeroGPT, GPTZero, Turnitin, Copyleaks — flags the pattern in a second.",

  "bypass.cards.title": "How the AI text humanizer works",
  "bypass.cards.1.title": "Remove the ChatGPT watermark",
  "bypass.cards.1.text":
    "We rewrite ChatGPT text like a human — removing the phrasing it leans on and rebuilding paragraph structure while keeping the meaning.",
  "bypass.cards.2.title": "Burstiness",
  "bypass.cards.2.text":
    "Humans write unevenly: short sentences alternate with long ones. HomoText reproduces that rhythm.",
  "bypass.cards.3.title": "Works across models",
  "bypass.cards.3.text":
    "The algorithm masks text from ChatGPT, Claude, Gemini, DeepSeek and YandexGPT alike.",
  "bypass.cards.4.title": "Meaning stays intact",
  "bypass.cards.4.text":
    "Unlike cheap paraphrasers, we never swap your facts, numbers and terminology for absurd synonyms.",

  "bypass.reviews.title": "Trusted by writers and content creators",
  "bypass.review1.text":
    "“I write Telegram posts with Claude. Readers used to complain about the plastic tone. I started running them through HomoText — engagement and reach went up, the text came alive.”",
  "bypass.review1.author": "Maxim, SMM manager",
  "bypass.review2.text":
    "“A great anti-detector. I used it on a cover letter. ZeroGPT scored it 100% AI; after processing it dropped to 4%.”",
  "bypass.review2.author": "Anna, marketer",

  "bypass.faq.title": "FAQ about getting past AI detectors",
  "bypass.faq.1.q": "Does it work with the newest models (GPT-4o, Claude 3.5)?",
  "bypass.faq.1.a":
    "Yes. This is a ChatGPT text humanizer: the system keeps analysing how new language models generate text, so it strips the machine trail even from the most advanced versions.",
  "bypass.faq.2.q": "Which languages does HomoText support?",
  "bypass.faq.2.a":
    "The algorithm clears AI detection in Russian, English, Spanish and Portuguese.",
  "bypass.faq.3.q": "Are you just swapping words for synonyms?",
  "bypass.faq.3.a":
    "No. Plain synonymising breaks the logic of the text and is easy to detect. We rewrite ChatGPT text like a human, changing the syntax and rhythm rather than swapping words.",

  "bypass.cta.title": "Get rid of AI templates right now",
  "bypass.cta.text":
    "Not sure how to make ChatGPT text sound human? Sign up — your first free attempts are on us.",
  "bypass.cta.button": "Humanize text",
  "bypass.backHome": "← Back to home",
  "footer.bypass": "ChatGPT anti-detector",

  // ─── AI detector cluster (/ai-detector) ──────────────────────────────────
  "meta.detector.title":
    "Free AI Detector — Check if Text is AI Online | HomoText",
  "meta.detector.description":
    "Check whether a text was written by AI: a 0–100% score and reasons. Free, with 5 runs as a gift.",

  "detector.h1": "Check if text is AI-written — online AI detector",
  "detector.subtitle":
    "Paste text to see the AI probability (0–100%) and why. If it reads machine-written, humanize it right away.",
  "detector.demoPlaceholder":
    "Paste the text you want to check for AI (up to 1,000 characters)...",

  "detector.cards.title": "How AI detection works",
  "detector.cards.1.title": "0–100% score",
  "detector.cards.1.text":
    "We show the probability the text was generated by AI and explain which signals point to it.",
  "detector.cards.2.title": "3 reasons",
  "detector.cards.2.text":
    "Not just a number: we break down the clichés, even rhythm and wording that make text look machine-written.",
  "detector.cards.3.title": "Humanize in one click",
  "detector.cards.3.text":
    "Found AI traces? Turn the text into natural, human writing right in this window.",

  "detector.faq.title": "AI text check — FAQ",
  "detector.faq.1.q": "How accurate is the AI detector?",
  "detector.faq.1.a":
    "The score is indicative, not a verdict: AI detectors can be wrong in both directions. Treat it as a signal.",
  "detector.faq.2.q": "Is the AI text check free?",
  "detector.faq.2.a":
    "Yes — the first 5 runs are free after signing in via Telegram or Google, no card required.",
  "detector.faq.3.q": "What if my text is flagged as AI?",
  "detector.faq.3.a":
    "Run it through HomoText: we remove clichés and the machine rhythm so the text reads human.",

  "detector.cta.title": "Check your text now",
  "detector.cta.text":
    "Paste your text above to see how machine-written it is, then humanize it in one click.",
  "detector.cta.button": "Check text",
  "detector.backHome": "← Back to home",
  "footer.detector": "AI detector",

  // ─── AI humanizer cluster (/ai-humanizer) ────────────────────────────────
  "meta.humanizer.title":
    "AI Text Humanizer — Humanize AI Text Online | HomoText",
  "meta.humanizer.description":
    "Free AI text humanizer: rewrite ChatGPT, Claude and Gemini output into natural human writing. Humanize AI text online in one click.",

  "humanizer.h1": "AI Text Humanizer — Make AI Text Sound Human",
  "humanizer.subtitle":
    "Rewrite AI-generated text into natural, human writing. Remove AI clichés and the machine rhythm — keep your meaning. First 5 runs are free.",
  "humanizer.demoPlaceholder":
    "Paste ChatGPT, Claude or Gemini text (up to 1,000 characters)...",

  "humanizer.cards.title": "How the AI text humanizer works",
  "humanizer.cards.1.title": "Breaks the machine rhythm",
  "humanizer.cards.1.text":
    "AI writes in even, predictable sentences. We rebuild the syntax so it reads like a person wrote it.",
  "humanizer.cards.2.title": "Removes AI clichés",
  "humanizer.cards.2.text":
    "The stock phrases and filler that give text away are stripped — not just swapped for synonyms.",
  "humanizer.cards.3.title": "Keeps your meaning",
  "humanizer.cards.3.text":
    "Facts, figures and tone survive. Only the robotic shell changes.",

  "humanizer.faq.title": "AI text humanizer — FAQ",
  "humanizer.faq.1.q": "What is an AI text humanizer?",
  "humanizer.faq.1.a":
    "A service that rewrites AI-generated text into natural human language: it removes clichés, evens out the rhythm and makes the wording feel human without changing your meaning or facts.",
  "humanizer.faq.2.q": "Is the AI humanizer free?",
  "humanizer.faq.2.a":
    "Yes — the first 5 runs are free after sign-up, up to 1,500 characters each. After that, a Pro subscription or token packs.",
  "humanizer.faq.3.q": "Which AI models does it work with?",
  "humanizer.faq.3.a":
    "ChatGPT, Claude, Gemini, DeepSeek and YandexGPT output — in English, Spanish, Portuguese and Russian.",

  "humanizer.cta.title": "Humanize your text right now",
  "humanizer.cta.text":
    "Paste your text above — the humanizer strips the AI clichés and machine rhythm in one click.",
  "humanizer.cta.button": "Humanize AI text",
  "humanizer.backHome": "← Back to home",
  "footer.humanizer": "AI text humanizer",

  // ─── Undetectable AI cluster (/undetectable-ai) ──────────────────────────
  "meta.undetectable.title":
    "Undetectable AI — Make AI Text Pass as Human | HomoText",
  "meta.undetectable.description":
    "Rewrite AI text so it no longer reads machine-generated: strip the ChatGPT and Claude watermarks. Natural, human text — 5 runs free.",

  "undetectable.h1": "Undetectable AI — Text That Doesn't Read AI-Generated",
  "undetectable.subtitle":
    "Rewrite AI text into natural, human writing with no machine fingerprint. Strip the ChatGPT, Claude and Gemini watermarks — verify the result in any detector.",
  "undetectable.demoPlaceholder":
    "Paste text a detector flags as AI (up to 1,000 characters)...",

  "undetectable.cards.title": "Why detectors flag your text",
  "undetectable.cards.1.title": "Low perplexity",
  "undetectable.cards.1.text":
    "Models pick the most probable word, so text reads too smooth and predictable. We add living lexical variety.",
  "undetectable.cards.2.title": "Even rhythm",
  "undetectable.cards.2.text":
    "Humans write unevenly — short sentences next to long ones. We restore that natural, ragged rhythm.",
  "undetectable.cards.3.title": "Stock constructions",
  "undetectable.cards.3.text":
    "Lead-in phrases and clichés give machine text away. We remove them — no hidden characters, no tricks.",

  "undetectable.faq.title": "Undetectable AI — FAQ",
  "undetectable.faq.1.q": "What is undetectable AI?",
  "undetectable.faq.1.a":
    "Text rewritten so it can't be confidently told apart from human writing: no machine rhythm, no clichés, no model watermarks.",
  "undetectable.faq.2.q": "Can undetectable AI be detected?",
  "undetectable.faq.2.a":
    "Detectors keep improving, so there's no 100% guarantee. But we remove exactly the signals they look for (perplexity and burstiness), so the text passes naturally. Verify the output in any detector.",
  "undetectable.faq.3.q": "Is it legal?",
  "undetectable.faq.3.a":
    "Yes. HomoText is a legal style editor: it makes your draft natural and readable rather than fooling checkers with technical tricks.",

  "undetectable.cta.title": "Make your text read human",
  "undetectable.cta.text":
    "Paste your text above — we remove the machine fingerprint so it stops reading AI-generated.",
  "undetectable.cta.button": "Humanize AI text",
  "undetectable.backHome": "← Back to home",
  "footer.undetectable": "Undetectable AI",

  // ─── Account (/account) ─────────────────────────────────────────────────
  "meta.account.title": "Account — HomoText",
  "meta.account.description":
    "Token balance, free attempts left and token top-up packs.",
  "topup.title": "Account",
  "topup.balance": "Balance: {n} tokens",
  "topup.free": "Free attempts left: {n}",
  "topup.packs": "Top up tokens",
  "topup.needLogin": "Sign in on the site to see your balance and top up tokens.",
  "topup.login": "Sign in on the site",
  "topup.error": "Could not load the data. Please refresh the page.",
  "topup.back": "← Back to home",

  // ─── Support (/support) ─────────────────────────────────────────────────
  "meta.support.title": "Support — HomoText",
  "meta.support.description":
    "How to reach HomoText support: Telegram and email. We help with email confirmation, token purchases and extension sign-in.",
  "support.title": "Support",
  "support.intro":
    "Message either channel — we usually reply within one business day. Describe what happened and attach a screenshot: it makes troubleshooting faster.",
  "support.tgLabel": "Telegram",
  "support.tgValue": "@homotext_support",
  "support.tgNote": "Fastest channel, answered by a human.",
  "support.emailLabel": "Email",
  "support.emailValue": "svjatoslav0312@gmail.com",
  "support.emailNote": "For an official reply or when you need to attach documents.",
  "support.faqTitle": "Common requests",
  "support.f1q": "The confirmation email never arrives",
  "support.f1a":
    "Check the spam folder and that the address has no typos. A code stays valid for 10 minutes; request a new one with “Resend code”. If nothing arrives within an hour, message us on Telegram and we will confirm the address manually.",
  "support.f2q": "I paid for tokens but the balance did not change",
  "support.f2a":
    "Send the date, the amount and the last four digits of the card (we never need the full number). We will check the payment with the provider and credit the tokens manually if the notification was lost.",
  "support.f3q": "The extension cannot sign in",
  "support.f3a":
    "With email and password, check the keyboard layout and Caps Lock. With Telegram or Google, make sure a popup blocker is not swallowing the window. A screenshot of the error text helps.",
  "support.f4q": "How do I delete my account and data",
  "support.f4a":
    "Write to support from the registered address. We delete the account, the processing history and the linked providers, and confirm by email. This usually takes up to 30 days.",
  "support.dataTitle": "Personal data",
  "support.dataText":
    "How we store and process data is described in the privacy policy and the terms.",
  "support.privacy": "Privacy policy",
  "support.oferta": "Terms",
  "support.back": "← Back to home",

  // ─── Blog (/blog) ───────────────────────────────────────────────────────
  "meta.blog.title": "Blog — HomoText",
  "meta.blog.description":
    "Guides and articles on humanizing AI text, bypassing detectors and protecting content from filters.",
  "blog.title": "Blog",
  "blog.subtitle": "Guides on working with AI text and protecting your content.",
  "blog.readMore": "Read",
  "blog.backToBlog": "← All posts",
  "blog.empty": "Nothing here yet — posts are coming soon.",

  // ─── Text studio ────────────────────────────────────────────────────────
  "tools.humanize": "Humanize",
  "tools.paraphrase": "Paraphrase",
  "tools.summarize": "Summarize",
  "tools.expand": "Expand",
  "tools.generate": "Generate",
  "tools.detect": "AI detector",
  "tools.grammar": "Grammar",
  "tools.humanizeDesc": "Rewrites AI text into natural human writing: strips the clichés and the even rhythm, keeping the meaning.",
  "tools.paraphraseDesc": "Says the same thing differently, keeping meaning and tone; changed words are highlighted with alternatives.",
  "tools.summarizeDesc": "Condenses the text to its key ideas and facts — about a quarter of the length.",
  "tools.expandDesc": "Fleshes the idea out: adds explanations, examples and context.",
  "tools.generateDesc": "Writes a new text from scratch from your topic or brief (up to 2000 characters).",
  "tools.detectDesc": "Estimates how likely the text is AI-written (0–100%) and explains why.",
  "tools.grammarDesc": "Fixes spelling and punctuation without changing the meaning, and lists the corrections.",
  "tools.humanizeRun": "Humanize",
  "tools.paraphraseRun": "Paraphrase",
  "tools.summarizeRun": "Summarize",
  "tools.expandRun": "Expand",
  "tools.generateRun": "Generate",
  "tools.detectRun": "Check for AI",
  "tools.grammarRun": "Check grammar",
  "tools.subscriptionRequired": "Paid tools require an active subscription.",
  "tools.subscribe": "Subscribe",
  "tools.paidOnly": "Pro",
  "tools.requireAuth": "Sign in to use this tool.",
  "tools.topic": "Topic or brief",
  "tools.topicPlaceholder": "E.g. a Telegram post about a product launch…",
  "tools.changes": "Changes",
  "tools.alternatives": "Alternatives",
  "tools.score": "AI probability",
  "tools.detectDisclaimer": "A heuristic model estimate — not a detector verdict.",
  "tools.issues": "Corrections",
  "editor.edit": "Editor",
  "editor.preview": "Preview",
  "editor.bold": "Bold",
  "editor.italic": "Italic",
  "editor.h2": "Heading 2",
  "editor.h3": "Heading 3",
  "editor.list": "List",
  "editor.quote": "Quote",
  "editor.code": "Code",
  "editor.link": "Link",
}

export default en
