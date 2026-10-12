import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText


def send_verification_code(to_email: str, code: str) -> None:
    """Отправить код подтверждения на email. Если SMTP не настроен — логируем код."""
    host = os.getenv("SMTP_HOST", "")
    port = int(os.getenv("SMTP_PORT", "587"))
    user = os.getenv("SMTP_USER", "")
    password = os.getenv("SMTP_PASSWORD", "")
    from_addr = os.getenv("SMTP_FROM", user)

    if not host or not user or not password:
        print(f"[VERIFICATION CODE for {to_email}]: {code}")
        return

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "Код подтверждения HomoText"
    msg["From"] = from_addr
    msg["To"] = to_email
    body = (
        "Здравствуйте!\n\n"
        f"Ваш код подтверждения для HomoText: {code}\n\n"
        "Код действителен 10 минут. Если вы не регистрировались на homotext.ru, "
        "просто проигнорируйте это письмо.\n"
    )
    msg.attach(MIMEText(body, "plain", "utf-8"))

    with smtplib.SMTP(host, port, timeout=20) as s:
        s.starttls()
        s.login(user, password)
        s.sendmail(from_addr, [to_email], msg.as_string())
