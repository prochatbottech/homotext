import re

import pytest

from lib import yandexgpt


def _noise_profile() -> dict:
    return {
        "typo_words": 2,
        "typo_chance_p": 100,
        "double_space_p": 100,
        "missing_space_p": 100,
        "lowercase_p": 100,
        "filler_p": 100,
        "fillers": [" кст", " в общем"],
    }


def test_post_process_never_cyrillic():
    """Омоглиф-подмена удалена: на латинице результат не должен содержать кириллицы."""
    for _ in range(20):
        out = yandexgpt._post_process(
            "Synonym tool thing here, and another phrase to process.", _noise_profile()
        )
        assert re.search(r"[а-яёА-ЯЁ]", out) is None, f"cyrillic in: {out!r}"


def test_language_lock_english():
    lock = yandexgpt._language_lock("This is an English sentence about tools.")
    assert lock
    assert "LANGUAGE LOCK" in lock


def test_language_lock_russian_empty():
    assert yandexgpt._language_lock("Русский текст для очеловечивания.") == ""


async def test_humanize_english_gets_lock(monkeypatch):
    captured = {}

    async def fake_call(system, text, temperature=0.95):
        captured["system"] = system
        return (
            "Short phrase. "
            "And a longer sentence that carries more words to keep the rhythm "
            "uneven and pass the validator. Another short one."
        ), 10

    monkeypatch.setattr(yandexgpt, "_call", fake_call)
    monkeypatch.setattr(yandexgpt, "HUMANIZE_DETECT_GATE", False)
    await yandexgpt.humanize("This is an English sentence about tools.", style="student")
    assert "LANGUAGE LOCK" in captured["system"]


async def test_humanize_russian_no_lock(monkeypatch):
    captured = {}

    async def fake_call(system, text, temperature=0.95):
        captured["system"] = system
        return "Коротко. А это длинное предложение, которое проверяет ритм.", 10

    monkeypatch.setattr(yandexgpt, "_call", fake_call)
    monkeypatch.setattr(yandexgpt, "HUMANIZE_DETECT_GATE", False)
    await yandexgpt.humanize("Русский текст для проверки.", style="student")
    assert "LANGUAGE LOCK" not in captured["system"]
