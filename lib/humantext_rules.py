"""Стилометрические правила HomoText (калиброваны по до-нейросетевому корпусу 1996–2001).

Загружает `lib/humantext_rules.json`, отбирает правила по дисциплине и стилю,
собирает «стилометрический профиль» для системного промпта гуманизатора и
валидирует результат (burstiness, длина предложений, повторы AI-клише).
"""

import json
import os
import re

from lib import ai_signals

BASE = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(BASE, "humantext_rules.json"), encoding="utf-8") as _f:
    RULESET = json.load(_f)

DISCIPLINES = ("law", "economics", "tech_it", "medicine", "humanities", "natural_sciences")

# Правила калиброваны на рефератах/курсовых, поэтому применяем только к
# академической семье стилей, а не к marketing/SEO/youth.
ACADEMIC_STYLES = {"academic", "student", "school"}

GLOBAL_TARGETS = RULESET["global_targets"]
CLICHE_CAPS = RULESET["ai_cliche_frequency_caps_per_1k_words"]
DISCIPLINE_PROFILES = RULESET.get("discipline_profiles", {})
RULES = RULESET["rules"]

# Консервативные словоформы для авто-детекта дисциплины (граница слова слева).
_KEYWORDS: dict[str, list[str]] = {
    "law": ["закон", "статья", "кодекс", "уголовн", "гражданск", "право", "суд",
            "истец", "ответчик", "договор", "юридическ", "приговор", "нормативн",
            "собственност", "сделка", "наследств"],
    "economics": ["экономик", "финанс", "рынок", "инфляц", "бюджет", "валов", "ввп",
                  "банк", "инвестиц", "капитал", "биржа", "акция", "облигац",
                  "доход", "издержк", "монопол", "прибыл"],
    "tech_it": ["программирован", "алгоритм", "компьютер", "интернет", "сервер",
                "база данных", "микросервис", "нейросет", "машинное обучение",
                "протокол", "компил", "процессор", "операционн", "антивирус"],
    "medicine": ["медицин", "болезн", "пациент", "диагноз", "лечени", "симптом",
                 "инфекци", "препарат", "иммун", "клиник", "врач", "вирион", "клетк"],
    "natural_sciences": ["физик", "химическ", "математик", "биолог", "экологи", "почв",
                         "молекул", "атом", "энерг", "реакци", "геолог", "астроном",
                         "термодинам", "квантов", "элемент"],
    "humanities": ["философ", "литератур", "истори", "искусств", "роман", "писател",
                   "поэт", "культур", "психолог", "жанр", "эстетик", "этик",
                   "религ", "хронологи", "памятник"],
}

# Многосоставные ключи лимитов клише раскладываются на варианты для подсчёта.
_CLICHE_VARIANTS: dict[str, list[str]] = {
    "подводя итог": ["подводя итог"],
    "в заключение": ["в заключение"],
    "данный подход / инструмент / метод": ["данный подход", "данный инструмент", "данный метод"],
    "на сегодняшний день": ["на сегодняшний день"],
    "следует отметить": ["следует отметить"],
    "более того": ["более того"],
    "в свою очередь": ["в свою очередь"],
    "в настоящее время": ["в настоящее время"],
    "кроме того": ["кроме того"],
    "таким образом": ["таким образом"],
}


def _has_keyword(kw: str, text: str) -> bool:
    """Совпадение по префиксу с границей слова слева (не в середине слова)."""
    return re.search(r"(?<![а-яёa-z])" + re.escape(kw), text) is not None


def detect_discipline(text: str) -> str | None:
    """Консервативный авто-детект дисциплины. None — неуверенно (→ только universal)."""
    low = (text or "").lower()
    scores = {d: sum(1 for kw in kws if _has_keyword(kw, low)) for d, kws in _KEYWORDS.items()}
    ranked = sorted(scores.items(), key=lambda kv: -kv[1])
    best_disc, best = ranked[0]
    second = ranked[1][1] if len(ranked) > 1 else 0
    if best >= 2 and best > second:
        return best_disc
    return None


def _normalize(discipline: str | None) -> str:
    d = (discipline or "").strip().lstrip("#").lower()
    return d if d in DISCIPLINES else ""


def select_rules(discipline: str | None, style: str) -> list[dict]:
    """Правила для данной дисциплины и стиля. Не-академические стили → [] (не вмешиваемся)."""
    if style not in ACADEMIC_STYLES:
        return []
    d = _normalize(discipline)

    def applies(rule: dict) -> bool:
        tags = [t.lstrip("#").lower() for t in rule.get("discipline_tags", [])]
        if "universal" in tags:
            return True
        return bool(d) and d in tags

    selected = [r for r in RULES if applies(r)]
    selected.sort(key=lambda r: -r.get("intensity_weight", 0))
    return selected


def build_stylometric_block(discipline: str | None, style: str, max_rules: int = 6) -> str:
    """Текст «стилометрического профиля» для системного промпта. Пустая строка — не применять."""
    rules = select_rules(discipline, style)
    if not rules:
        return ""
    gt = GLOBAL_TARGETS
    lines = [
        "СТИЛОМЕТРИЧЕСКИЙ ПРОФИЛЬ (живое человеческое письмо, НЕ LLM):",
        "Целевой ритм текста: ~%.0f%% предложений короче 8 слов, ~%.0f%% длиннее 30 слов, "
        "средняя длина ~%.0f слов, разброс длины предложений (CV) не ниже %.2f."
        % (
            gt["short_sentences_le7_words_pct"],
            gt["long_sentences_ge30_words_pct"],
            gt["mean_sentence_length_words"],
            gt["burstiness_cv_min"],
        ),
    ]
    for r in rules[:max_rules]:
        inj = r.get("prompt_injection", "").strip()
        cap = r.get("safety_cap", "").strip()
        line = "- " + inj
        if cap:
            line += " (ограничение: " + cap + ")"
        lines.append(line)
    return "\n".join(lines)


def validate(text: str, discipline: str | None = None) -> dict:
    """Замерить «человечность» результата: burstiness, длина предложений, повторы клише.

    Возвращает dict с `passed` (bool), `burstiness_cv`, `violations` (список строк).
    Для текстов документного размера (≥400 слов) дополнительно проверяет
    per-1k-кэпы AI-связок, безличные конструкции и авторское присутствие по
    профилю дисциплины (`discipline_profiles` в humantext_rules.json).
    """
    raw = (text or "").strip()
    sentences = [s.strip() for s in re.split(r"(?<=[.!?…])\s+", raw) if s.strip()]
    if not sentences:
        return {"passed": True, "burstiness_cv": 0.0, "mean_sent_len": 0.0,
                "short_pct": 0.0, "long_pct": 0.0, "violations": []}

    lens = [len(s.split()) for s in sentences]
    mean = sum(lens) / len(lens)
    std = (sum((x - mean) ** 2 for x in lens) / len(lens)) ** 0.5
    cv = std / mean if mean else 0.0
    short_pct = 100 * sum(1 for x in lens if x <= 7) / len(lens)
    long_pct = 100 * sum(1 for x in lens if x >= 30) / len(lens)

    violations: list[str] = []
    if cv < GLOBAL_TARGETS["burstiness_cv_min"]:
        violations.append(
            "слишком ровный ритм (CV %.2f < %.2f) — увеличь разброс длины предложений"
            % (cv, GLOBAL_TARGETS["burstiness_cv_min"])
        )

    low = raw.lower()
    words = len(raw.split())

    # Короткие тексты — щадящий режим: только явный повтор (≥2 раза).
    for key, variants in _CLICHE_VARIANTS.items():
        n = sum(low.count(v) for v in variants)
        if n >= 2:
            violations.append("повтор клише «%s» (%d раза)" % (key, n))
        elif n == 1 and key in ("подводя итог", "в заключение"):
            violations.append("клише «%s» в финале" % key)

    # Документный режим (≥400 слов): per-1k-кэпы AI-связок, безличные, авторство.
    if words >= 400:
        per1k = words / 1000.0
        for key, variants in _CLICHE_VARIANTS.items():
            cap = CLICHE_CAPS.get(key)
            if cap is None:
                continue
            n = sum(low.count(v) for v in variants)
            if n and n / per1k > cap:
                violations.append(
                    "связка-штамп «%s»: %d раз (норма до ~%.2f на 1000 слов)"
                    % (key, n, cap)
                )

        imp = ai_signals.count_terms(raw, ai_signals.IMPERSONALS)
        if imp >= 2:
            violations.append(
                "безличные канцелярские конструкции («представляется…», "
                "«следует отметить…», «можно заключить…»): %d" % imp
            )

        d = _normalize(discipline)
        profile = DISCIPLINE_PROFILES.get("#" + d) if d else None
        # Ритуальные цели профиля дисциплины (или глобальные): доля коротких и длинных.
        short_target = (
            profile.get("short_sents_le7_pct")
            if profile and profile.get("short_sents_le7_pct")
            else GLOBAL_TARGETS["short_sentences_le7_words_pct"]
        )
        long_target = (
            profile.get("long_sents_ge30_pct")
            if profile and profile.get("long_sents_ge30_pct")
            else GLOBAL_TARGETS["long_sentences_ge30_words_pct"]
        )
        if short_pct < short_target * 0.6:
            violations.append(
                "мало коротких рубленых предложений: %.0f%% (цель ~%.0f%%) — добавь 3–5 "
                "коротких фраз по 3–7 слов"
                % (short_pct, short_target)
            )
        if long_pct < long_target * 0.6:
            violations.append(
                "мало длинных развёрнутых предложений: %.0f%% (цель ~%.0f%%) — сделай 1–2 "
                "предложения на 30+ слов"
                % (long_pct, long_target)
            )

        if profile and profile.get("first_person_sg_per_1k", 0) > 0:
            fp = ai_signals.count_terms(raw, ai_signals.FIRST_PERSON)
            if fp < 1:
                violations.append(
                    "нет авторского присутствия («я/мы/автор») — добавь 1–2 органичных вхождения "
                    "без штампов «на мой взгляд»"
                )

    return {
        "passed": not violations,
        "burstiness_cv": round(cv, 3),
        "mean_sent_len": round(mean, 1),
        "short_pct": round(short_pct, 1),
        "long_pct": round(long_pct, 1),
        "violations": violations,
    }


def build_corrective_directive(violations: list[str]) -> str:
    """Инструкция усиления по найденным нарушениям."""
    if not violations:
        return ""
    return (
        "УСИЛЬ ЧЕЛОВЕЧНОСТЬ ТЕКСТА (не меняй смысл, факты, цифры, имена, термины, ссылки): "
        + "; ".join(violations)
        + ". Конкретно: добавь 1–2 органичных вхождения 1-го лица (без штампов «на мой взгляд»); "
        "сделай 3–5 коротких рубленых предложений (3–7 слов) И сохрани/добавь 2–4 длинных "
        "(30+ слов) — не дроби всё на короткие; убери безличные конструкции и шаблонные связки; "
        "пиши проще, как думающий человек, но сохрани академический жанр и терминологию."
    )
