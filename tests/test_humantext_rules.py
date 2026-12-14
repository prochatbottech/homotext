from lib import humantext_rules as h


def test_detect_discipline_law():
    text = "Истец обратился в суд, судья рассмотрел статью 159 Уголовного кодекса. Норма договора нарушена."
    assert h.detect_discipline(text) == "law"


def test_detect_discipline_economics():
    text = "Рынок акций вырос, банк снизил ставку. Инфляция и бюджет экономики изменились."
    assert h.detect_discipline(text) == "economics"


def test_detect_discipline_tech_it():
    text = "Алгоритм и компьютер, программирование сервера. Интернет-протокол и машинное обучение."
    assert h.detect_discipline(text) == "tech_it"


def test_detect_discipline_medicine():
    text = "Пациент получил диагноз, врач назначил лечение. Симптомы болезни и препарат."
    assert h.detect_discipline(text) == "medicine"


def test_detect_discipline_natural_sciences():
    text = "Физика и химические реакции, экология почв. Молекулы и атомы вещества."
    assert h.detect_discipline(text) == "natural_sciences"


def test_detect_discipline_humanities():
    text = "Философ и писатель, история романа. Литературный жанр и культура."
    assert h.detect_discipline(text) == "humanities"


def test_detect_discipline_unknown():
    text = "Сегодня хорошая погода, я гулял в парке и читал книгу."
    assert h.detect_discipline(text) is None


def test_select_rules_universal_only():
    rules = h.select_rules(None, "academic")
    assert rules
    for r in rules:
        tags = [t.lstrip("#").lower() for t in r["discipline_tags"]]
        assert "universal" in tags


def test_select_rules_law_includes_domain():
    ids = [r["id"] for r in h.select_rules("law", "academic")]
    assert "law_lex_evaluative_register_01" in ids


def test_select_rules_non_academic_style_empty():
    assert h.select_rules("law", "commercial") == []
    assert h.select_rules(None, "seo") == []


def test_select_rules_unknown_discipline_is_universal():
    ids = {r["id"] for r in h.select_rules("bogus", "academic")}
    # неизвестная дисциплина → только universal-правила
    assert "law_lex_evaluative_register_01" not in ids


def test_build_stylometric_block_gated():
    assert "СТИЛОМЕТРИЧЕСКИЙ ПРОФИЛЬ" in h.build_stylometric_block("law", "academic")
    assert h.build_stylometric_block("law", "commercial") == ""


def test_validate_even_rhythm_fails():
    text = "Это первое предложение. Это второе предложение. Это третье предложение. Это четвёртое предложение."
    result = h.validate(text)
    assert result["passed"] is False
    assert any("ритм" in v for v in result["violations"])


def test_validate_bursty_passes():
    text = (
        "Коротко. А это уже значительно более длинное предложение, которое тянется "
        "дольше и содержит много слов, чтобы показать разброс. Ещё фраза. И снова "
        "длинная конструкция с перечислением фактов, цифр и пояснений, которая занимает "
        "много места в тексте и делает ритм неровным."
    )
    result = h.validate(text)
    assert result["burstiness_cv"] > 0.6


def test_validate_repeated_cliche_fails():
    text = "Таким образом, первый вывод. Таким образом, второй вывод."
    result = h.validate(text)
    assert result["passed"] is False
    assert any("таким образом" in v for v in result["violations"])


# --- Проверка авто-детекта в конвейере (humanize) ---

from lib import yandexgpt  # noqa: E402


def _bursty_ok() -> str:
    return (
        "Коротко. "
        "А это длинное предложение, которое содержит много слов и тянется, чтобы "
        "показать разброс длины и не уронить валидатор в ретрай. "
        "Снова фраза. "
        "И ещё одна длинная конструкция с перечислением фактов, цифр и пояснений, "
        "которая занимает много места и делает ритм текста неровным."
    )


async def test_humanize_auto_detect_law(monkeypatch):
    captured = {}

    async def fake_call(system, text, temperature=0.95):
        captured["system"] = system
        return _bursty_ok(), 10

    monkeypatch.setattr(yandexgpt, "_call", fake_call)
    monkeypatch.setattr(yandexgpt, "HUMANIZE_DETECT_GATE", False)
    law_text = "Истец обратился в суд, судья рассмотрел статью 159 УК, договор нарушен."
    await yandexgpt.humanize(law_text, style="academic")
    assert "СТИЛОМЕТРИЧЕСКИЙ ПРОФИЛЬ" in captured["system"]
    # law-правило подключилось авто-детектом (без явного discipline)
    assert "далеко не безупречно" in captured["system"]


async def test_humanize_generic_text_universal_only(monkeypatch):
    captured = {}

    async def fake_call(system, text, temperature=0.95):
        captured["system"] = system
        return _bursty_ok(), 10

    monkeypatch.setattr(yandexgpt, "_call", fake_call)
    monkeypatch.setattr(yandexgpt, "HUMANIZE_DETECT_GATE", False)
    generic = "Сегодня хорошая погода, я гулял в парке и читал книгу."
    await yandexgpt.humanize(generic, style="academic")
    assert "СТИЛОМЕТРИЧЕСКИЙ ПРОФИЛЬ" in captured["system"]
    assert "далеко не безупречно" not in captured["system"]
