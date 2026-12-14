"""Adversarial-гейт детектора в humanize + блендинг детектора."""

import json

from lib import yandexgpt

BURSTY = (
    "Коротко. А это длинное предложение, которое содержит много слов и тянется, "
    "чтобы показать разброс длины и не уронить валидатор в ретрай. Снова фраза. "
    "И ещё одна длинная конструкция с перечислением фактов, цифр и пояснений."
)


def _patch_call(monkeypatch, calls):
    async def fake_call(system, text, temperature=0.95):
        calls.append(system)
        return BURSTY, 10

    monkeypatch.setattr(yandexgpt, "_call", fake_call)
    monkeypatch.setattr(yandexgpt, "HUMANIZE_DETECT_GATE", True)


async def test_gate_retries_when_detected(monkeypatch):
    calls = []
    _patch_call(monkeypatch, calls)
    scores = [80.0, 40.0]

    async def fake_gate(text):
        return (scores.pop(0), ["шаблонные связки"]) if scores else (None, [])

    monkeypatch.setattr(yandexgpt, "_detect_gate_score", fake_gate)
    await yandexgpt.humanize("Рынок акций вырос, банк снизил ставку.", style="academic")
    # первый вызов + один повтор по гейту (оценка упала с 80 до 40 — улучшение принято)
    assert len(calls) == 2


async def test_gate_skipped_when_no_score(monkeypatch):
    calls = []
    _patch_call(monkeypatch, calls)

    async def fake_gate(text):
        return None, []

    monkeypatch.setattr(yandexgpt, "_detect_gate_score", fake_gate)
    await yandexgpt.humanize("Рынок акций вырос, банк снизил ставку.", style="academic")
    assert len(calls) == 1


async def test_gate_skipped_when_flag_off(monkeypatch):
    calls = []

    async def fake_call(system, text, temperature=0.95):
        calls.append(system)
        return BURSTY, 10

    monkeypatch.setattr(yandexgpt, "_call", fake_call)
    monkeypatch.setattr(yandexgpt, "HUMANIZE_DETECT_GATE", False)
    await yandexgpt.humanize("Рынок акций вырос, банк снизил ставку.", style="academic")
    assert len(calls) == 1


async def test_gate_not_applied_to_non_academic(monkeypatch):
    calls = []

    async def fake_call(system, text, temperature=0.95):
        calls.append(system)
        return BURSTY, 10

    monkeypatch.setattr(yandexgpt, "_call", fake_call)
    monkeypatch.setattr(yandexgpt, "HUMANIZE_DETECT_GATE", True)
    await yandexgpt.humanize("Сделай текст живым и продающим.", style="commercial")
    # гейт только для академической семьи — вызов один
    assert len(calls) == 1


async def test_detect_blend_merges_lexical_reasons(monkeypatch):
    llm_json = json.dumps(
        {"score": 90, "reasons": ["ровные предложения", "шаблонный зачин"]},
        ensure_ascii=False,
    )

    async def fake_call(system, text, temperature=0.7):
        return llm_json, 10

    monkeypatch.setattr(yandexgpt, "_call", fake_call)
    monkeypatch.setattr(yandexgpt, "DETECT_LLM_WEIGHT", 0.6)

    # Чистый «живой» текст: лексический скор заметно ниже LLM-90 → итог опускается.
    text = (
        "В своей работе я рассматриваю рынок акций. Вывод прост. "
        "А вот длинное предложение с перечислением фактов и цифр, чтобы ритм был неровным."
    )
    out = await yandexgpt.run_tool("detect", text)

    assert isinstance(out.get("score"), (int, float))
    assert out["score"] < 90
    assert out["score"] > 20
    reasons = out.get("reasons", [])
    assert any("авторск" in r for r in reasons)
    assert len(reasons) <= 5


async def test_detect_blend_can_raise_ai_marker_text(monkeypatch):
    llm_json = json.dumps({"score": 70, "reasons": ["ровный ритм"]}, ensure_ascii=False)

    async def fake_call(system, text, temperature=0.7):
        return llm_json, 10

    monkeypatch.setattr(yandexgpt, "_call", fake_call)
    monkeypatch.setattr(yandexgpt, "DETECT_LLM_WEIGHT", 0.6)

    text = "Таким образом, следует отметить, что данный подход играет важную роль в современном мире."
    out = await yandexgpt.run_tool("detect", text)

    assert isinstance(out.get("score"), (int, float))
    assert out["score"] > 70  # лексика тянет оценку вверх
    assert any("связк" in r for r in out.get("reasons", []))
