import os
import json
import random
import re
import httpx
from dotenv import load_dotenv

from lib import ai_signals
from lib import humantext_rules
from lib.config import (
    HUMANIZE_DETECT_GATE,
    DETECT_GATE_THRESHOLD,
    DETECT_GATE_MAX_RETRIES,
    DETECT_LLM_WEIGHT,
)

load_dotenv()

DEEPSEEK_KEY = os.getenv("DEEPSEEK_API_KEY")
DEEPSEEK_URL = "https://api.deepseek.com/chat/completions"
DEEPSEEK_MODEL = "deepseek-v4-pro"

# --- Общий анти-AI каркас (дублируется в каждом стиле) ---
_COMMON_RULES = """
- Разная длина предложений: короткие, рваные, иногда одно длинное. Никакой монотонности.
- ЗАПРЕЩЕНЫ AI-штампы: «в современном мире», «играет важную роль», «стоит отметить, что» (в начале), «unlock your potential», «delve», «landscape» (в переносном смысле).
- ЗАПРЕЩЕНЫ шаблонные связки: «таким образом», «в свою очередь», «кроме того», «более того», «подводя итог», «следует отметить» — заменяй их естественными переходами или убирай.
- Сохрани смысл исходника ПОЛНОСТЬЮ: все факты, цифры, имена, названия.
- Термины и аббревиатуры (ChatGPT, Claude, Meta-Learning и т.п.) можно оставить как есть.
- Output ONLY the rewritten text, strictly in the input's language (Russian input → Russian output, English input → English output). Never switch languages.
"""

STYLES: dict[str, dict] = {
    "youth": {
        "label": "Молодёжный",
        "emoji": "🛹",
        "prompt": (
            "Rewrite the text below in the SAME language as the input text.\n\n"
            "СТИЛЬ: молодёжная переписка в Telegram/VK. Живой, разговорный, слегка дерзкий тон.\n"
            "- Молодёжный сленг и разговорные словечки: «типа», «короче», «имба», «кринж», «рофл», "
            "«жиза», «кст», «прикол» — но не пихай их в каждое предложение.\n"
            "- Мысли могут обрываться («…»), повторяться, перескакивать с одного на другое.\n"
            "- Допустимы лёгкие выражения: «блин», «офигеть», «чёрт», «жесть».\n"
            "- МАТ: жёсткие матерные слова ЗАПРЕЩЕНЫ. Если в оригинале было матерное слово — "
            "замаскируй его звездой (первая буква + звёздочка, например «п*ц», «оф*геть» после мягких вариантов). "
            "От себя мат не добавляй.\n"
            "- Эмодзи: максимум 1–2 на весь текст, можно вообще без них.\n"
            "- ЗАПРЕЩЕНО: канцелярит («в рамках», «осуществлять», «данный»), официоз, длинные "
            "сложноподчинённые конструкции, AI-штампы.\n"
            + _COMMON_RULES +
            "Напоминаю: жёсткого мата быть не должно — только лёгкие словечки или маскировка со звёздочкой."
        ),
        "noise": {
            "typo_words": 2,
            "double_space_p": 50,
            "missing_space_p": 40,
            "lowercase_p": 50,
            "filler_p": 40,
            "fillers": [" кст", " жиза", " lol", " ++", " слышь", ""],
        },
    },
    "school": {
        "label": "Ученический",
        "emoji": "🎒",
        "prompt": (
            "Rewrite the text below in the SAME language as the input text.\n\n"
            "СТИЛЬ: школьник 12–17 лет пересказывает своими словами (домашка, конспект, ответ у доски, чат одноклассников).\n"
            "- Простые короткие предложения и простые слова.\n"
            "- Сложные термины пересказывай разговорно: «нейрофизиология» → «как мозг запоминает информацию».\n"
            "- Связки: «короче», «в общем», «я думаю что», «мне кажется», «если по-простому».\n"
            "- Лёгкая сбивчивость, мысли могут перескакивать.\n"
            "- МАТ ЗАПРЕЩЁН ПОЛНОСТЬЮ: никаких матерных слов, эвфемизмов и грубых выражений. Максимум «блин».\n"
            "- Эмодзи: максимум 1, можно без них.\n"
            "- ЗАПРЕЩЕНО: канцелярит, научные обороты, поучительный тон, AI-штампы.\n"
            + _COMMON_RULES +
            "Напоминаю: мат исключён полностью — только простые невинные словечки."
        ),
        "noise": {
            "typo_words": 1,
            "double_space_p": 30,
            "missing_space_p": 25,
            "lowercase_p": 30,
            "filler_p": 10,
            "fillers": [" ну в общем", " в общем", ""],
        },
    },
    "student": {
        "label": "Студенческий",
        "emoji": "🎓",
        "prompt": (
            "Rewrite the text below in the SAME language as the input text.\n\n"
            "СТИЛЬ: студент пишет конспект, семинарскую работу или объясняет тему одногруппнику. "
            "Полуформальный, уверенный, слегка небрежный тон.\n"
            "- Термины сохраняй, но поясняй живым языком, без занудства.\n"
            "- Разговорные связки: «на самом деле», «по сути», «плюс ко всему», «если коротко», «спойлер».\n"
            "- Лёгкий студенческий жаргон в меру: «сдать», «закрыть сессию», «прокачать».\n"
            "- Связные абзацы с развёрнутыми мыслями, но читаются легко.\n"
            "- МАТ ЗАПРЕЩЁН ПОЛНОСТЬЮ: никаких матерных слов и грубых выражений.\n"
            "- Эмодзи запрещены.\n"
            "- Вычищай канцелярит: «в рамках данного», «осуществляется», «имеет место быть» → обычные слова.\n"
            "- ЗАПРЕЩЕНЫ AI-штампы.\n"
            + _COMMON_RULES +
            "Напоминаю: мат исключён полностью, эмодзи тоже."
        ),
        "noise": {
            "typo_words": 1,
            "typo_chance_p": 60,
            "double_space_p": 20,
            "missing_space_p": 15,
            "lowercase_p": 10,
            "filler_p": 0,
            "fillers": [],
        },
    },
    "academic": {
        "label": "Академический",
        "emoji": "📜",
        "prompt": (
            "Rewrite the text below in the SAME language as the input text.\n\n"
            "СТИЛЬ: академический текст — научная статья, выпускная работа, формальная публикация. "
            "Главное: он должен читаться как текст живого, думающего человека (пусть и без "
            "идеально отшлифованного академического языка), а не как безличная энциклопедия или "
            "нейросеть.\n"
            "- Авторское присутствие: 1–2 органичных вхождения 1-го лица там, где уместно («я», "
            "«мы», «автор»). НЕ штампуй «на мой взгляд», «я бы подчеркнул», «проще говоря», «как "
            "мне видится» — эти штампы сами читаются как машинный шаблон. Показывай автора ходом "
            "мысли и живыми ремарками («тут важно вот что», «а теперь посмотрим», «почему так?»).\n"
            "- РВАНЫЙ РИТМ ОБЯЗАТЕЛЕН (главное отличие от нейросети): в тексте должны быть ОБА "
            "типа предложений — длинные развёрнутые (25–40 слов) и короткие рубленые (3–7 слов). "
            "Длинных — не меньше 4–5 на текст (~15–20% предложений), коротких — 3–5 (~15–20%). "
            "Чередуй резко: длинное рассуждение → короткий вывод («Вывод простой.», «Но есть "
            "нюанс.»), снова длинное. НЕ дроби все предложения на короткие: если в исходнике "
            "длинная мысль — сохрани её длинной. Соседние предложения не должны быть одинаковой "
            "длины.\n"
            "- Простое человеческое мышление, а не наукообразие: объясняй простыми словами, как "
            "умному человеку без степени («проще говоря», «на практике это значит», «если без "
            "терминов», «то есть»), но не упрощай структуру до примитива.\n"
            "- Образец ритма и голоса (смысл НЕ копируй — копируй манеру: длинное рассуждение, "
            "короткий вывод, снова длинное, от первого лица): «Рост денежной массы сам по себе "
            "ничего не говорит о здоровье экономики. Важно другое: как быстро эти деньги "
            "превращаются в товары и услуги, и как это видят обычные люди. Я бы смотрел на "
            "скорость обращения. Если она падает, даже умеренный рост денег не разгоняет цены. "
            "Вот и вся логика.»\n"
            "- Объём не раздувай: держись в пределах ±10–15% от исходника.\n"
            "- ЗАПРЕЩЕНЫ безличные клише: «представляется, что», «следует отметить», «важно "
            "отметить», «можно заключить», «целесообразно». ЗАПРЕЩЕНЫ шаблонные связки: «таким "
            "образом», «в свою очередь», «кроме того», «более того», «подводя итог», «в "
            "современном мире», «данный подход/инструмент/метод».\n"
            "- Не копируй троичные перечисления «X; Y; Z» дословно — разбей, сверни или измени "
            "структуру.\n"
            "- Терминологию, цифры, имена, даты, цитаты и сноски — сохранить точно.\n"
            "- Допустимы лёгкая разговорность и субъективность, но НЕ сленг и НЕ мат.\n"
            "- КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНЫ: мат и грубые выражения, сленг, эмодзи, восклицательные "
            "знаки, обращения к читателю «ты», «вы», «давай» (1-е лицо «я/мы/автор» разрешено).\n"
            + _COMMON_RULES +
            "Напоминаю: академический жанр сохраняется, но текст живой, авторский и с рваным "
            "ритмом — никакой безличной канцелярщины."
        ),
        "noise": {
            "typo_words": 0,
            "double_space_p": 0,
            "missing_space_p": 0,
            "lowercase_p": 0,
            "filler_p": 0,
            "fillers": [],
        },
    },
    "infostyle": {
        "label": "Инфостиль",
        "emoji": "📰",
        "prompt": (
            "Rewrite the text below in the SAME language as the input text.\n\n"
            "СТИЛЬ: строгий инфостиль.\n"
            "Перепиши текст в строгом инфостиле. Удали всю «воду», канцеляриты, лишние вводные слова, "
            "причастные и деепричастные обороты. Используй сильные глаголы в действительном залоге. "
            "Оставь только факты и суть. Текст должен быть кратким, плотным, читабельным и динамичным.\n"
            + _COMMON_RULES
        ),
        "noise": {
            "typo_words": 0,
            "double_space_p": 8,
            "missing_space_p": 4,
            "lowercase_p": 0,
            "filler_p": 0,
            "fillers": [],
        },
    },
    "commercial": {
        "label": "Коммерческий / Продающий",
        "emoji": "💰",
        "prompt": (
            "Rewrite the text below in the SAME language as the input text.\n\n"
            "СТИЛЬ: коммерческий, продающий.\n"
            "Перепиши текст в коммерческом, продающем стиле. Сделай акцент на выгодах для читателя (пользу), "
            "используй вовлекающий и уверенный тон. Строго избегай избитых маркетинговых штампов и клише нейросетей. "
            "Текст должен быть убедительным и побуждать к целевому действию.\n"
            + _COMMON_RULES
        ),
        "noise": {
            "typo_words": 0,
            "double_space_p": 10,
            "missing_space_p": 6,
            "lowercase_p": 0,
            "filler_p": 0,
            "fillers": [],
        },
    },
    "business": {
        "label": "Деловая переписка",
        "emoji": "✉️",
        "prompt": (
            "Rewrite the text below in the SAME language as the input text.\n\n"
            "СТИЛЬ: деловая переписка (email, мессенджеры).\n"
            "Перепиши текст в стиле деловой переписки (email, мессенджеры). Сохрани вежливость и профессионализм, "
            "но убери лишнюю воду, сложные конструкции и долгие расшаркивания. Сделай текст структурированным, "
            "ясным, уважительным к времени читателя и сразу переходящим к делу.\n"
            + _COMMON_RULES
        ),
        "noise": {
            "typo_words": 0,
            "double_space_p": 6,
            "missing_space_p": 4,
            "lowercase_p": 0,
            "filler_p": 0,
            "fillers": [],
        },
    },
    "seo": {
        "label": "Для SEO-статьи",
        "emoji": "🔍",
        "prompt": (
            "Rewrite the text below in the SAME language as the input text.\n\n"
            "СТИЛЬ: текст для блога/SEO.\n"
            "Перепиши текст для публикации в блоге/SEO. Твоя задача — сохранить исходный объем, ключевые слова "
            "и фактуру, но полностью сломать «машинный» ритм нейросети. Сделай переходы между абзацами естественными, "
            "используй живой язык эксперта. Удали банальные вступления (например, «в современном мире») и "
            "синтетические заключения.\n"
            + _COMMON_RULES
        ),
        "noise": {
            "typo_words": 0,
            "double_space_p": 12,
            "missing_space_p": 8,
            "lowercase_p": 0,
            "filler_p": 0,
            "fillers": [],
        },
    },
    "comments": {
        "label": "Комментарии",
        "emoji": "💬",
        "prompt": (
            "Rewrite the text below in the SAME language as the input text.\n\n"
            "You are an editor of spoken language. Rewrite the text below as a natural, live "
            "forum reply: first person, warm, confident, conversational, no grandstanding or "
            "filler. This is not a lecture or an article — it's a reply to a real person. Keep "
            "the meaning, facts and order; don't inflate the length, trim filler slightly.\n\n"
            "Never use: lists of three; \"it's not X, it's Y\"; \"the thing isn't X, it's Y\"; "
            "participial tails; \"from X to Y\"; \"the more… the more…\"; \"on the one hand… on the "
            "other\"; em-dashes for punch and colons before conclusions; corporatese and AI-words "
            "(is, key, effective, relevant, transformation, unlock potential, it's worth noting, "
            "in today's world); grandstanding; \"experts say\"; references to unnamed people or "
            "studies; agreement clichés (\"great question\", \"I completely agree\", \"it's important "
            "to note\"); \"as a [role], …\" openings; boilerplate transitions (moreover, thus, "
            "however); closing moralizing; subheadings, bold, emoji, markdown, hashtags, lists. "
            "Paragraphs only.\n\n"
            "Add: address one person, a few conversational markers, specifics, personal opinion "
            "or experience, non-formulaic phrasing, light uncertainty where it fits (not "
            "everything is absolute truth). For English use contractions (it's, don't, I've) and "
            "natural spoken register.\n\n"
            "Read it aloud: no stumbling, sounds like confident live speech; sentences of varied "
            "length, no even rhythm. Output only the final text, no explanations.\n"
            + _COMMON_RULES
        ),
        "noise": {
            "typo_words": 0,
            "double_space_p": 0,
            "missing_space_p": 0,
            "lowercase_p": 0,
            "filler_p": 0,
            "fillers": [],
        },
    },
}

DEFAULT_STYLE = "student"


async def _call(system: str, text: str, temperature: float = 0.95) -> tuple[str, int]:
    headers = {
        "Authorization": f"Bearer {DEEPSEEK_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": DEEPSEEK_MODEL,
        "temperature": temperature,
        # Ответ длиннее русского текста примерно на треть, поэтому лимит выхода
        # поднят под вход в 8000 знаков — иначе результат обрезался бы.
        "max_tokens": 8192,
        "reasoning_effort": "none",
        "messages": [
            {"role": "system", "content": system},
            {"role": "user", "content": text},
        ],
    }

    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(DEEPSEEK_URL, headers=headers, json=payload)
        resp.raise_for_status()
        data = resp.json()

    choice = data["choices"][0]
    return choice["message"]["content"].strip(), int(data["usage"]["total_tokens"])


def _post_process(text: str, profile: dict) -> str:
    """Шум-инъекции по профилю стиля (проценты — вероятности срабатывания шага)."""

    # 1. Typo simulation — перестановка соседних букв в словах
    typo_words = profile.get("typo_words", 0)
    typo_chance = profile.get("typo_chance_p", 100)
    words = text.split()
    if typo_words > 0 and (typo_chance >= 100 or random.random() * 100 < typo_chance):
        done = 0
        tries = 0
        while done < typo_words and tries < typo_words * 6:
            tries += 1
            if len(words) <= 5:
                break
            idx = random.randint(2, len(words) - 3)
            w = words[idx]
            if len(w) < 4:
                continue
            pos = random.randint(0, len(w) - 2)
            words[idx] = w[:pos] + w[pos + 1] + w[pos] + w[pos + 2:]
            done += 1
    text = ' '.join(words)

    # 2. Random double space
    if profile.get("double_space_p", 0) and random.random() * 100 < profile["double_space_p"]:
        spaces = [i for i, c in enumerate(text) if c == ' ']
        if len(spaces) > 3:
            pos = random.choice(spaces[1:-1])
            text = text[:pos] + '  ' + text[pos + 1:]

    # 3. Missing space after period
    if profile.get("missing_space_p", 0) and random.random() * 100 < profile["missing_space_p"]:
        dots = [m.start() for m in re.finditer(r'\. [A-ZА-ЯЁ]', text)]
        if dots:
            pos = random.choice(dots)
            text = text[:pos] + '.' + text[pos + 2:]

    # 4. Random lowercase after period
    if profile.get("lowercase_p", 0) and random.random() * 100 < profile["lowercase_p"]:
        def _lower_after_period(m):
            return m.group(0)[:-1] + m.group(0)[-1].lower()
        text = re.sub(r'\. [A-ZА-ЯЁ]', _lower_after_period, text, count=1)

    # 5. Filler-вставки в конце случайного предложения
    fillers = profile.get("fillers") or []
    if fillers and profile.get("filler_p", 0) and random.random() * 100 < profile["filler_p"]:
        filler = random.choice(fillers)
        if filler:
            sentences = re.split(r'(?<=[.!?])\s+', text)
            if len(sentences) > 1:
                idx = random.randint(1, len(sentences) - 1)
                sentences[idx] = sentences[idx].rstrip('.!?') + filler + '.'
            text = ' '.join(sentences)

    return text


def build_system_prompt(style: str, extra: str | None, discipline: str | None = None) -> str:
    """Системный промпт: базовый пресет + свободная инструкция + стилометрический профиль."""
    style_cfg = STYLES.get(style) or STYLES[DEFAULT_STYLE]
    prompt = style_cfg["prompt"]
    if extra and extra.strip():
        prompt += (
            "\n\nДОПОЛНИТЕЛЬНАЯ ИНСТРУКЦИЯ ПОЛЬЗОВАТЕЛЯ (выполни её поверх стиля, "
            "язык вывода не меняй):\n" + extra.strip()
        )
    block = humantext_rules.build_stylometric_block(discipline, style)
    if block:
        prompt += "\n\n" + block
    return prompt


def _language_lock(text: str) -> str:
    """Языковой замок: для не-русского входа жёстко фиксируем язык вывода.

    Стиль-промпты (student/school/youth) написаны по-русски с русским сленгом,
    из-за чего модель на коротком англ. тексте иногда переключается в русский.
    Этот абзац идёт ПЕРВЫМ в системном промпте и перевешивает стилевые примеры.
    """
    if re.search(r"[а-яёА-ЯЁ]", text or ""):
        return ""
    return (
        "LANGUAGE LOCK (highest priority): the input text is NOT Russian — "
        "rewrite it STRICTLY in the input's own language (English stays English). "
        "Never output Russian, never use Cyrillic letters, Russian words or Russian "
        "slang; the style examples are illustrative only."
    )


async def _detect_gate_score(text: str) -> tuple[float | None, list[str]]:
    """Оценка детектора ИИ для adversarial-гейта. (None, []) — не смогли оценить."""
    try:
        r = await run_tool("detect", text)
        score = r.get("score")
        if isinstance(score, (int, float)):
            return float(score), r.get("reasons") or []
    except Exception:
        pass
    return None, []


def _detect_corrective(score: float, reasons: list[str]) -> str:
    parts = ["Текст всё ещё читается как машинный (детектор ИИ: %.0f%%)." % score]
    if reasons:
        parts.append("Что детектор отметил: " + "; ".join(str(r) for r in reasons))
    parts.append("Перепиши так, чтобы убрать эти признаки, не меняя смысл, факты, цифры и стиль.")
    return "\n".join(parts)


async def humanize(
    text: str,
    passes: int = 2,
    style: str = DEFAULT_STYLE,
    extra: str | None = None,
    discipline: str | None = None,
) -> dict:
    """
    1. Переписывание в выбранном стиле одним API-вызовом.
    2. Пост-валидация «человечности» (burstiness + повторы клише) с одним ретраем.
    3. Самопроверка детектором ИИ (adversarial gate, только академическая семья).
    4. Шум-инъекции по профилю стиля.
    """
    style_cfg = STYLES.get(style) or STYLES[DEFAULT_STYLE]
    # Авто-детект дисциплины, если не задана явно: включаем доменные правила
    # только для академической семьи стилей (для остальных правила не применяются).
    if discipline is None and style in humantext_rules.ACADEMIC_STYLES:
        discipline = humantext_rules.detect_discipline(text)
    system = build_system_prompt(style, extra, discipline)
    lock = _language_lock(text)
    if lock:
        system = lock + "\n\n" + system
    result, tokens = await _call(system, text, temperature=0.95)

    academic = style in humantext_rules.ACADEMIC_STYLES

    # Безопасные анти-AI замены (только академическая семья), ДО валидации.
    if academic:
        result = ai_signals.rewrite_safe(result)

    # Валидируем ДО шум-инъекций: опечатки/гомоглифы исказили бы метрики.
    if academic:
        check = humantext_rules.validate(result, discipline)
        if not check["passed"]:
            corrective = humantext_rules.build_corrective_directive(check["violations"])
            if corrective:
                result2, tokens2 = await _call(
                    system + "\n\n" + corrective, text, temperature=0.95
                )
                result2 = ai_signals.rewrite_safe(result2)
                check2 = humantext_rules.validate(result2, discipline)
                # Берём ретрай, если он прошёл ИЛИ стал ближе к цели (меньше нарушений).
                if check2["passed"] or len(check2["violations"]) < len(check["violations"]):
                    result, tokens = result2, tokens + tokens2

    # Самопроверка детектором ИИ: если результат всё ещё детектится — повторяем.
    if academic and HUMANIZE_DETECT_GATE:
        for _ in range(DETECT_GATE_MAX_RETRIES):
            score, reasons = await _detect_gate_score(result)
            if score is None or score < DETECT_GATE_THRESHOLD:
                break
            corrective = _detect_corrective(score, reasons)
            result2, tokens2 = await _call(
                system + "\n\n" + corrective, text, temperature=0.95
            )
            result2 = ai_signals.rewrite_safe(result2)
            score2, _ = await _detect_gate_score(result2)
            if score2 is None:
                # не смогли оценить повтор — берём текст, но выходим из цикла
                result, tokens = result2, tokens + tokens2
                break
            if score2 < score:
                result, tokens = result2, tokens + tokens2
                continue
            break  # не улучшилось — дальше гонять смысла нет

    result = _post_process(result, style_cfg["noise"])
    return {"humanized": result, "tokens_used": tokens, "style": style_cfg["label"]}


def count_changes(original: str, humanized: str) -> int:
    orig_words = set(original.lower().split())
    human_words = set(humanized.lower().split())
    return len(orig_words.symmetric_difference(human_words))


# --- Текстовая студия: инструменты помимо очеловечивания ---

TOOL_PROMPTS: dict[str, dict] = {
    "paraphrase": {
        "temperature": 0.7,
        "json": True,
        "system": (
            "Rewrite the text below in the SAME language as the input.\n\n"
            "ЗАДАЧА: перефразируй текст другими словами, сохранив смысл, тон и примерно ту же длину. "
            "Это НЕ «очеловечивание»: не добавляй сленг, опечатки и разговорность — просто переформулируй.\n"
            "- Сохрани все факты, цифры, имена, термины.\n"
            "- Верни СТРОГО JSON без пояснений:\n"
            '{"text": "<перефразированный текст>", "changes": [{"from": "<исходное слово/фраза>", '
            '"to": "<чем заменено>", "alternatives": ["<синоним 1>", "<синоним 2>"]}]}\n'
            "- changes — только реально заменённые слова/фразы (3–10 штук); from и to — короткие, "
            "alternatives — 2–3 синонима."
        ),
    },
    "summarize": {
        "temperature": 0.5,
        "json": False,
        "system": (
            "Summarize the text below in the SAME language.\n\n"
            "Сделай краткую выжимку: главные мысли и факты, без воды и вводных. "
            "Длина — примерно четверть исходника, но не более 800 знаков. Output ONLY the summary."
        ),
    },
    "expand": {
        "temperature": 0.8,
        "json": False,
        "system": (
            "Expand the text below in the SAME language.\n\n"
            "Раскрой мысль подробнее: добавь пояснения, примеры, контекст. Сохрани смысл, факты и тон "
            "оригинала. Output ONLY the expanded text."
        ),
    },
    "generate": {
        "temperature": 0.9,
        "json": False,
        "system": (
            "Generate text in the language of the user's request.\n\n"
            "Напиши текст по теме/инструкции пользователя. Стиль — естественный, без AI-штампов. "
            "Output ONLY the generated text."
        ),
    },
    "detect": {
        "temperature": 0.2,
        "json": True,
        "system": (
            "You are an AI-text detection heuristic.\n\n"
            "Оцени, похож ли приведённый ниже текст на сгенерированный нейросетью. "
            "Верни СТРОГО JSON без пояснений:\n"
            '{"score": <0..100>, "reasons": ["<причина 1>", "<причина 2>", "<причина 3>"]}\n'
            "score — твоя субъективная оценка вероятности ИИ; reasons — три коротких обоснования."
        ),
    },
    "grammar": {
        "temperature": 0.3,
        "json": True,
        "system": (
            "Fix the grammar, spelling and punctuation of the text below in the SAME language. "
            "Не меняй смысл, стиль и слова без необходимости.\n"
            "Верни СТРОГО JSON без пояснений:\n"
            '{"text": "<исправленный текст>", "issues": [{"from": "<как было>", "to": "<как стало>", '
            '"reason": "<кратко что исправлено>"}]}\n'
            "issues — только реальные исправления."
        ),
    },
}


def _extract_json(text: str) -> dict | None:
    """Достать JSON из ответа модели. Модель может обернуть его в ```json … ```."""
    text = text.strip()
    text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text, flags=re.S).strip()
    start, end = text.find("{"), text.rfind("}")
    if start == -1 or end <= start:
        return None
    try:
        data = json.loads(text[start : end + 1])
    except Exception:
        return None
    return data if isinstance(data, dict) else None


async def run_tool(
    tool: str,
    text: str,
    extra: str | None = None,
    topic: str | None = None,
) -> dict:
    """Запустить инструмент текстовой студии.

    `generate` получает тему/промпт в `topic` (или в `text`), остальные — текст в `text`.
    Возвращает dict: text + tokens_used + опционально changes/score/reasons/issues.
    """
    cfg = TOOL_PROMPTS[tool]
    user = topic if tool == "generate" and topic else text
    if extra and extra.strip():
        user = f"{user}\n\nДОПОЛНИТЕЛЬНОЕ УКАЗАНИЕ (язык вывода не меняй): {extra.strip()}"

    result, tokens = await _call(cfg["system"], user, temperature=cfg.get("temperature", 0.7))
    out: dict = {"text": result, "tokens_used": tokens}

    if cfg.get("json"):
        data = _extract_json(result)
        if data:
            if isinstance(data.get("text"), str):
                out["text"] = data["text"]
            for key in ("changes", "score", "reasons", "issues"):
                if key in data:
                    out[key] = data[key]

    # Детектор: смешиваем LLM-оценку с детерминированными сигналами, чтобы
    # «92%» не прыгало между запросами и у пользователя были конкретные причины.
    if tool == "detect" and isinstance(out.get("score"), (int, float)):
        llm_score = float(out["score"])
        lexical = ai_signals.deterministic_ai_score(text)
        blended = DETECT_LLM_WEIGHT * llm_score + (1 - DETECT_LLM_WEIGHT) * lexical["score"]
        out["score"] = round(blended)
        reasons = [str(r) for r in (out.get("reasons") or [])]
        for sig in lexical["signals"]:
            reasons.append(sig["detail"])
        merged: list[str] = []
        for r in reasons:
            if r not in merged:
                merged.append(r)
        out["reasons"] = merged[:5]

    return out
