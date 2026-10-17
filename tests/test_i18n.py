"""Словари бота: полнота ключей и подстановка параметров.

Регрессия к рассинхрону словарей: если в одном языке ключ забыт, `t()` молча
отдаст русский текст. Тест ловит это до деплоя.
"""

import re

from lib.i18n import DEFAULT_LANG, LANGS, STRINGS, t

PLACEHOLDER = re.compile(r"\{(\w+)\}")


def test_all_languages_present():
    assert set(STRINGS) == set(LANGS)
    assert DEFAULT_LANG in STRINGS


def test_every_language_has_same_keys():
    base = set(STRINGS[DEFAULT_LANG])
    for lang in LANGS:
        assert set(STRINGS[lang]) == base, f"рассинхрон ключей в {lang}"


def test_placeholders_match_across_languages():
    base = STRINGS[DEFAULT_LANG]
    for lang in LANGS:
        for key, value in base.items():
            expected = set(PLACEHOLDER.findall(value))
            actual = set(PLACEHOLDER.findall(STRINGS[lang][key]))
            assert actual == expected, f"{lang}/{key}: {expected} != {actual}"


def test_no_empty_strings():
    for lang in LANGS:
        for key, value in STRINGS[lang].items():
            assert value.strip(), f"пустая строка {lang}/{key}"


def test_substitution():
    assert "42" in t("ru", "status.balance", used=42, balance="100")
    assert "{\\n" not in t("ru", "status.balance", used=42, balance="100")


def test_unknown_language_falls_back_to_default():
    assert t("de", "btn.status") == t(DEFAULT_LANG, "btn.status")


def test_unknown_key_returns_key():
    assert t("ru", "no.such.key") == "no.such.key"


def test_style_labels_exist_for_all_styles():
    from lib.yandexgpt import STYLES

    for lang in LANGS:
        for style in STYLES:
            assert t(lang, f"style.{style}") != f"style.{style}"
