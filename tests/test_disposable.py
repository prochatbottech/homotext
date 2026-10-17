"""Блэклист одноразовых почт на регистрации."""

import pytest

from lib.disposable_email import is_disposable, web_domain


@pytest.mark.parametrize(
    "email",
    [
        "a@mailinator.com",
        "b@10minutemail.com",
        "c@YOPMAIL.COM",
        "d@temp-mail.org",
        "e@guerrillamail.com",
        "  f@TrashMail.com  ",
    ],
)
def test_disposable_blocked(email: str):
    assert is_disposable(email) is True


@pytest.mark.parametrize(
    "email",
    ["user@gmail.com", "potsha@yandex.ru", "x@homotext.ru", "a@outlook.com", "b@mail.ru"],
)
def test_normal_allowed(email: str):
    assert is_disposable(email) is False


def test_domain_extracted_case_insensitive():
    assert web_domain("x@Mail.Ru") == "mail.ru"


def test_missing_at_returns_empty():
    assert web_domain("без-собаки") == ""
    assert web_domain("") == ""


def test_empty_email_not_disposable():
    assert is_disposable("") is False
