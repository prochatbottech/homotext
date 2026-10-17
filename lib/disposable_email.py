"""Одноразовые почтовые домены: на таких адресах регистрация не проходит.

Список намеренно статический и короткий: цель — отсечь самый дешёвый сценарий
накрутки бесплатных попыток (массовые регистрации на временную почту), а не
гнаться за сотнями сервисов, которые всё равно появляются быстрее, чем списки.
"""

DISPOSABLE_DOMAINS = {
    "10minutemail.com",
    "20minutemail.com",
    "dispostable.com",
    "emailondeck.com",
    "fakeinbox.com",
    "getnada.com",
    "guerrillamail.com",
    "guerrillamail.info",
    "guerrillamail.net",
    "maildrop.cc",
    "mailinator.com",
    "mohmal.com",
    "sharklasers.com",
    "spam4.me",
    "temp-mail.org",
    "tempmail.com",
    "tempmail.net",
    "throwawaymail.com",
    "trashmail.com",
    "wegwerfemail.de",
    "yopmail.com",
}


def web_domain(email: str) -> str:
    """Домен адреса в нижнем регистре ('' если адрес без @)."""
    local, _, domain = (email or "").strip().rpartition("@")
    return domain.strip().lower() if local else ""


def is_disposable(email: str) -> bool:
    return web_domain(email) in DISPOSABLE_DOMAINS
