# -*- coding: utf-8 -*-
"""Полный деплой бэкенда: app.py, bot.py и ВСЕ lib/*.py с py_compile и рестартом обоих сервисов.

Перед деплоем прогоняются тесты (`python -m pytest -q`): если они красные,
скрипт останавливается и сервер не трогает. Аварийный обход — `--skip-tests`.

(Старый deploy_api.py возил только app.py/auth.py/yandexgpt.py — из-за него
Фазы 4-5 (yandex oauth, orders) так и не попали на сервер.)
"""
import paramiko, sys, time, hashlib, os, subprocess
from dotenv import load_dotenv

# Корень проекта — от расположения скрипта (deploy/ лежит внутри homotext/),
# чтобы переезд каталога на другой диск не ломал деплой.
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

load_dotenv(os.path.join(BASE, ".env"))

HOST = os.environ.get("SSH_HOST", "")
USER = os.environ.get("SSH_USER", "root")
PASSWORD = os.environ.get("SSH_PASSWORD", "")
if not HOST:
    sys.exit("SSH_HOST не задан — добавь его в .env (см. .env.example)")
if not PASSWORD:
    sys.exit("SSH_PASSWORD не задан — добавь его в .env (см. .env.example)")

# Список собирается динамически: раньше он был ручным, и новый модуль в lib/
# (например lib/core.py или lib/robokassa_client.py) мог не доехать на сервер,
# из-за чего app.py падал на ImportError после рестарта.
FILES = ["app.py", "bot.py", "lib/humantext_rules.json"] + sorted(
    f"lib/{name}"
    for name in os.listdir(os.path.join(BASE, "lib"))
    if name.endswith(".py")
)


def connect():
    c = paramiko.SSHClient()
    c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    c.connect(HOST, username=USER, password=PASSWORD, timeout=20, banner_timeout=20)
    c.get_transport().set_keepalive(30)
    return c


def run(c, cmd, timeout=120, quiet=True):
    chan = c.get_transport().open_session()
    chan.settimeout(timeout)
    chan.exec_command(cmd)
    buf, ebuf = b"", b""
    while True:
        if chan.recv_ready():
            buf += chan.recv(65536)
        if chan.recv_stderr_ready():
            ebuf += chan.recv_stderr(65536)
        if chan.exit_status_ready() and not chan.recv_ready() and not chan.recv_stderr_ready():
            break
        time.sleep(0.05)
    while chan.recv_ready():
        buf += chan.recv(65536)
    while chan.recv_stderr_ready():
        ebuf += chan.recv_stderr(65536)
    code = chan.recv_exit_status()
    if not quiet:
        out = buf.decode("utf-8", "replace").rstrip()
        err = ebuf.decode("utf-8", "replace").rstrip()
        if out:
            print(out)
        if err:
            print("[stderr]", err)
    return code, buf.decode("utf-8", "replace"), ebuf.decode("utf-8", "replace")


def upload(c, local, remote):
    content = open(local, encoding="utf-8").read()
    local_md5 = hashlib.md5(content.encode("utf-8")).hexdigest()
    assert not content.startswith("HEOF\n") and "\nHEOF\n" not in content, f"heredoc collision in {local}"
    body = content if content.endswith("\n") else content + "\n"
    cmd = "cat > " + remote + " << 'HEOF'\n" + body + "HEOF\n"
    code, _, err = run(c, cmd, quiet=True)
    if code != 0:
        sys.exit(f"UPLOAD FAILED {remote}: {err[:200]}")
    code, out, _ = run(c, f"md5sum {remote}")
    server_md5 = out.split()[0] if out else "?"
    ok = server_md5 == local_md5
    print(f"upload {local}: md5 {'OK' if ok else 'MISMATCH ' + server_md5}")
    if not ok:
        sys.exit("MD5 MISMATCH — deploy прерван")


def run_tests() -> None:
    """Гейт: деплой не начинается, пока тесты красные."""
    print("--- тесты (гейт перед деплоем) ---")
    result = subprocess.run(
        [sys.executable, "-m", "pytest", "-q"],
        cwd=BASE,
        capture_output=True,
        text=True,
    )
    if "No module named pytest" in (result.stderr or ""):
        sys.exit("pytest не установлен: pip install -r requirements-dev.txt")

    lines = [line for line in (result.stdout or "").splitlines() if line.strip()]
    if result.returncode == 0:
        print(lines[-1] if lines else "тесты зелёные")
        return

    # Красные тесты: показываем хвост вывода, чтобы сразу было видно, что упало.
    print("\n".join(lines[-15:]) if lines else (result.stderr or "")[-800:])
    sys.exit("ТЕСТЫ КРАСНЫЕ — деплой прерван (обойти: --skip-tests)")


if __name__ == "__main__":
    if "--skip-tests" in sys.argv:
        print("⚠️  Тесты пропущены (--skip-tests) — гейт отключён вручную")
    else:
        run_tests()

    c = connect()
    try:
        code, out, _ = run(c, "cp /opt/homotext/app.py /opt/homotext/app.py.bak-phase45 && cp /opt/homotext/bot.py /opt/homotext/bot.py.bak-phase45 && echo BAK_OK")
        print(out.strip() or "BAK_OK")

        for rel in FILES:
            local = os.path.join(BASE, rel)
            remote = "/opt/homotext/" + rel.replace("\\", "/")
            upload(c, local, remote)
            if rel.endswith(".py"):
                code, out, err = run(c, f"/opt/homotext/venv/bin/python3 -m py_compile {remote} && echo PYOK")
                if "PYOK" not in out:
                    sys.exit(f"SERVER COMPILE FAILED {remote}: {err[:300]}")
                print(f"py_compile {rel}: OK")
            else:
                print(f"upload {rel}: OK")

        print("restart homotext-api…")
        run(c, "systemctl restart homotext-api", quiet=False)
        time.sleep(6)
        code, out, _ = run(c, "systemctl show homotext-api -p ActiveState -p MainPID --no-pager")
        print(out.strip())
        code, out, _ = run(c, "journalctl -u homotext-api -n 8 --no-pager", quiet=False)

        print("restart homotext-bot…")
        run(c, "systemctl restart homotext-bot")
        time.sleep(5)
        code, out, _ = run(c, "systemctl show homotext-bot -p ActiveState -p MainPID --no-pager")
        print(out.strip())

        print("--- live checks ---")
        for path in ["/api/yandex-auth/start", "/api/subscription-status", "/api/create-payment"]:
            code, out, _ = run(c, f"curl -s -o /dev/null -w '%{{http_code}}' https://homotext.ru{path}")
            print(f"{path} -> {out}")
        code, out, _ = run(c, "ls /opt/homotext/homotext.db && /opt/homotext/venv/bin/python3 -c \"import sqlite3; con=sqlite3.connect('/opt/homotext/homotext.db'); print([r[0] for r in con.execute('SELECT name FROM sqlite_master WHERE type=\\\"table\\\"')])\"")
        print(out.strip())
    finally:
        c.close()
    print("\nBACKEND DEPLOY DONE")
