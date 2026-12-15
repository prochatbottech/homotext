"""Детерминированные сигналы «AI-текст» + безопасные анти-AI замены.

Независимый от LLM слой: считает маркеры, которые ловят детекторы ИИ, и даёт
быстрый локальный скор. Используется тремя потребителями:
  (1) валидатором humanize (lib/humantext_rules.validate),
  (2) блендингом детектора (lib/yandexgpt.run_tool, tool=detect),
  (3) eval-гарнессом (scripts/eval_ai_evasion.py).
"""

import re

# Безопасные однозначные замены. Применяются только к академической семье
# стилей и только к нижнему регистру — таблица минимальна намеренно, чтобы
# не ломать грамматику. Остальное регулирует промпт + ретрай валидатора.
SAFE_REWRITES: list[tuple[str, str]] = [
    ("в современном мире", ""),
    ("на сегодняшний день", "сейчас"),
    ("в настоящее время", "сейчас"),
]

# Связки/штампы, по которым детекторы помечают текст как ИИ.
AI_CONNECTIVES: list[str] = [
    "таким образом",
    "кроме того",
    "более того",
    "в свою очередь",
    "следует отметить",
    "важно отметить",
    "необходимо отметить",
    "необходимо подчеркнуть",
    "стоит отметить",
    "нельзя не отметить",
    "в современном мире",
    "в настоящее время",
    "на сегодняшний день",
    "играет важную роль",
    "играет ключевую роль",
    "подводя итог",
    "в заключение",
    "данный подход",
    "данный инструмент",
    "данный метод",
]

# Безличные канцелярские конструкции (частный случай AI-маркеров).
IMPERSONALS: list[str] = [
    "представляется, что",
    "представляется целесообразным",
    "можно заключить",
    "целесообразно",
    "отмечается, что",
    "следует подчеркнуть",
    "важно подчеркнуть",
    "следует понимать",
    "следует учитывать",
    "необходимо включать",
]

# Положительный сигнал «живой человек»: авторское/личное присутствие.
FIRST_PERSON: list[str] = [
    " я ",
    "автор",
    " мы ",
    "в своей работе",
    "на мой взгляд",
    "по моему мнению",
    "в данной работе",
]


def count_terms(text: str, terms: list[str]) -> int:
    """Число вхождений любого термина (без пересечений между разными терминами)."""
    low = (text or "").lower()
    return sum(low.count(t) for t in terms)


def sentence_lengths(text: str) -> list[int]:
    sents = [s.strip() for s in re.split(r"(?<=[.!?…])\s+", (text or "").strip()) if s.strip()]
    return [len(s.split()) for s in sents]


def rewrite_safe(text: str) -> str:
    """Применить таблицу безопасных замен. Возвращает текст и флаг изменений."""
    out = (text or "")
    changed = False
    for src, dst in SAFE_REWRITES:
        new = re.sub(re.escape(src), dst, out, flags=re.IGNORECASE)
        if new != out:
            out = new
            changed = True
    if changed:
        out = re.sub(r"[ \t]{2,}", " ", out)
    return out


def burstiness_cv(text: str) -> float:
    """Разброс длины предложений (CV). Низкий → ровный, «машинный» ритм."""
    lens = sentence_lengths(text)
    if not lens:
        return 0.0
    mean = sum(lens) / len(lens)
    if not mean:
        return 0.0
    std = (sum((x - mean) ** 2 for x in lens) / len(lens)) ** 0.5
    return std / mean


def deterministic_ai_score(text: str) -> dict:
    """Грубый локальный скор «похожести на ИИ» (0..100) + разбор сигналов.

    Это НЕ вердикт — только числовая подпорка для блендинга детектора и
    валидатора. Порог смысла задаёт вызывающий (обычно blend с LLM-оценкой).
    """
    raw = (text or "").strip()
    if not raw:
        return {"score": 0.0, "signals": []}

    words = len(raw.split())
    per1k = max(words / 1000.0, 1e-9)

    conn = count_terms(raw, AI_CONNECTIVES)
    imp = count_terms(raw, IMPERSONALS)
    fp = count_terms(raw, FIRST_PERSON)
    cv = burstiness_cv(raw)

    signals: list[dict] = []
    if conn:
        signals.append(
            {"kind": "connectives", "per_1k": round(conn / per1k, 2),
             "detail": f"связки-штампы: {conn} на {words} слов"}
        )
    if imp:
        signals.append(
            {"kind": "impersonals", "per_1k": round(imp / per1k, 2),
             "detail": f"безличные конструкции: {imp} на {words} слов"}
        )
    if fp:
        signals.append(
            {"kind": "first_person", "per_1k": round(fp / per1k, 2),
             "detail": f"авторское присутствие («я/мы/автор»): {fp}"}
        )
    if cv < 0.72:
        signals.append(
            {"kind": "low_burstiness", "per_1k": 0.0,
             "detail": f"ровный ритм предложений (CV {cv:.2f})"}
        )

    # Простая монотонная эвристика: маркеры плюсуют, авторство/ритм — минусуют.
    score = 40.0
    score += min(conn / per1k, 10.0) * 4.0   # до +40
    score += min(imp / per1k, 6.0) * 5.0     # до +30
    score -= min(fp / per1k, 2.0) * 6.0      # до -12
    score += 0.0 if cv >= 0.72 else 12.0
    score = max(0.0, min(100.0, score))
    return {"score": round(score, 1), "signals": signals}
