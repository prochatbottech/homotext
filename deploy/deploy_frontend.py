# -*- coding: utf-8 -*-
"""Деплой фронтенда: сборка -> staging -> атомарная подмена -> reload nginx.

Почему так, а не «распаковать поверх»:
  * Сборка локализована: страницы лежат в /ru, /en, /es, /pt, а index.html
    НЕ генерируется вообще. Поэтому старый `try_files ... /index.html` в nginx
    отдавал бы 404 на все адреса — конфиг обязан ехать вместе с файлами.
  * Файлы и конфиг применяются одной командой (mv + reload), иначе между
    «новые файлы со старым nginx» и «новый nginx со старыми файлами» сайт
    лежит в любом случае.

Порядок: собрать -> выложить в frontend.new -> проверить синтаксис nginx ->
подменить каталог и reload одной командой -> проверить живые маршруты.
"""
import paramiko, sys, time, hashlib, os, tarfile, subprocess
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

FRONTEND = os.path.join(BASE, "frontend")
OUT = os.path.join(FRONTEND, "out")
NGINX_CONF = os.path.join(BASE, "deploy", "nginx-homotext.conf")
NGINX_LIMITS = os.path.join(BASE, "deploy", "nginx-limits.conf")
TARBALL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "frontend-out.tar.gz")
REMOTE_TAR = "/tmp/frontend-out.tar.gz"
REMOTE_STAGE = "/opt/homotext/frontend.new"
REMOTE_LIVE = "/opt/homotext/frontend"
REMOTE_CONF = "/etc/nginx/sites-available/homotext"
# Зоны limit_req живут в http-контексте → отдельный файл в conf.d.
REMOTE_LIMITS = "/etc/nginx/conf.d/homotext-limits.conf"

# Маршруты для финальной проверки: (путь, ожидаемый HTTP-код, ожидаемый lang)
LIVE_CHECKS = [
    ("/", 200, "ru"),
    ("/en", 200, "en"),
    ("/es", 200, "es"),
    ("/pt", 200, "pt"),
    ("/privacy", 200, "ru"),
    ("/en/privacy", 200, "en"),
    ("/miniapp", 200, "ru"),
    ("/en/miniapp", 200, "en"),
    ("/oferta", 200, "ru"),
    ("/students", 200, "ru"),
    ("/en/students", 200, "en"),
    ("/es/students", 200, "es"),
    ("/pt/students", 200, "pt"),
    ("/seo-copywriting", 200, "ru"),
    ("/en/seo-copywriting", 200, "en"),
    ("/es/seo-copywriting", 200, "es"),
    ("/pt/seo-copywriting", 200, "pt"),
    ("/chatgpt-bypass", 200, "ru"),
    ("/en/chatgpt-bypass", 200, "en"),
    ("/es/chatgpt-bypass", 200, "es"),
    ("/pt/chatgpt-bypass", 200, "pt"),
    ("/account", 200, "ru"),
    ("/en/account", 200, "en"),
    ("/support", 200, "ru"),
    ("/en/support", 200, "en"),
    ("/blog", 200, "ru"),
    ("/en/blog", 200, "en"),
    ("/blog/top-5-ai-detectors", 200, "ru"),
    ("/en/blog/top-5-ai-detectors", 200, "en"),
    ("/humanize-ai-text", 301, None),
    ("/humanize-ai-text/", 301, None),
    ("/en/humanize-ai-text/", 301, None),
    ("/bypass-antiplagiat-vuz", 301, None),
    ("/bypass-antiplagiat-vuz/", 301, None),
    ("/en/bypass-antiplagiat-vuz/", 301, None),
    ("/pay", 200, "ru"),
    ("/pay-fail", 200, "ru"),
    ("/en/pay-fail", 200, "en"),
    ("/en/", 301, None),
    ("/privacy/", 301, None),
    ("/students/", 301, None),
    ("/ru/privacy", 301, None),
]


def connect():
    c = paramiko.SSHClient()
    c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    c.connect(HOST, username=USER, password=PASSWORD, timeout=20, banner_timeout=20)
    c.get_transport().set_keepalive(30)
    return c


def run(c, cmd, timeout=90, quiet=True):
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
    out = buf.decode("utf-8", "replace").rstrip()
    err = ebuf.decode("utf-8", "replace").rstrip()
    if not quiet:
        if out:
            print(out)
        if err:
            print("[stderr]", err)
    return code, out, err


def sftp_put_with_retry(c, local, remote, attempts=3):
    for i in range(1, attempts + 1):
        try:
            sftp = c.open_sftp()
            sftp.put(local, remote)
            sftp.close()
            print(f"sftp put OK (попытка {i})")
            return
        except Exception as e:
            print(f"sftp put попытка {i} не удалась: {type(e).__name__}: {str(e)[:120]}")
            time.sleep(3)
    sys.exit("SFTP PUT FAILED после всех попыток")


def build_frontend():
    print("build frontend (npm.cmd run build)…")
    r = subprocess.run('cmd /c "npm.cmd run build"', cwd=FRONTEND, shell=True,
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        print(r.stdout[-2000:])
        print(r.stderr[-2000:])
        sys.exit("BUILD FAILED")
    # index.html в сборке нет by design — проверяем файл, который точно должен быть.
    if not os.path.isfile(os.path.join(OUT, "ru", "miniapp.html")):
        sys.exit("out/ru/miniapp.html не найден — сборка неполная или изменилась структура")
    if os.path.isfile(os.path.join(OUT, "index.html")):
        print("внимание: в сборке появился index.html — nginx-конфиг рассчитан на /ru.html")
    print("build OK")


def make_tarball():
    if os.path.isfile(TARBALL):
        os.remove(TARBALL)
    with tarfile.open(TARBALL, "w:gz") as tar:
        tar.add(OUT, arcname=".")
    print(f"tarball: {os.path.getsize(TARBALL)} bytes")


def verify_live(c):
    print("\n--- live checks ---")
    failed = []
    for path, want_code, want_lang in LIVE_CHECKS:
        cmd = (
            f"curl -s -o /tmp/_v.html -w '%{{http_code}}' https://homotext.ru{path}; echo; "
            f"grep -o 'lang=\"[a-z]*\"' /tmp/_v.html | head -1"
        )
        _, out, _ = run(c, cmd)
        lines = out.splitlines()
        got_code = lines[0].strip() if lines else "?"
        got_lang = (lines[1].strip().replace('lang="', "").replace('"', "") if len(lines) > 1 else "")
        ok = (got_code == str(want_code)) and (want_lang is None or got_lang == want_lang)
        if not ok:
            failed.append((path, got_code, got_lang, want_code, want_lang))
        print(f"  {'OK ' if ok else 'FAIL'} {path:16} -> {got_code} {got_lang or '-':4} (ждали {want_code} {want_lang or '-'})")
    return failed


if __name__ == "__main__":
    if "--skip-build" not in sys.argv:
        build_frontend()
    else:
        print("--skip-build: используем существующий out/")
    make_tarball()

    c = connect()
    try:
        # 1. staging: распаковать рядом, живой каталог не трогаем
        sftp_put_with_retry(c, TARBALL, REMOTE_TAR)
        code, out, _ = run(c, f"md5sum {REMOTE_TAR}")
        local_md5 = hashlib.md5(open(TARBALL, "rb").read()).hexdigest()
        if not out or out.split()[0] != local_md5:
            sys.exit("MD5 MISMATCH tarball")
        print("tarball md5 OK")

        code, out, err = run(
            c,
            f"rm -rf {REMOTE_STAGE} && mkdir -p {REMOTE_STAGE} && "
            f"tar -xzf {REMOTE_TAR} -C {REMOTE_STAGE} && "
            f"test -f {REMOTE_STAGE}/ru.html && test -f {REMOTE_STAGE}/ru/miniapp.html && echo STAGE_OK",
        )
        if "STAGE_OK" not in out:
            sys.exit(f"STAGING FAILED: {err[:400]}")
        print("staging OK")

        # 2. конфиг nginx + проверка синтаксиса ДО подмены.
        #    Сначала зоны лимитов (conf.d), затем server-блок, который их использует.
        sftp_put_with_retry(c, NGINX_LIMITS, REMOTE_LIMITS)
        sftp_put_with_retry(c, NGINX_CONF, REMOTE_CONF)
        code, out, err = run(c, "nginx -t 2>&1")
        print(out or err)
        if "successful" not in (out + err):
            run(c, "cp $(ls -t /root/nginx-homotext.bak-* 2>/dev/null | head -1) "
                   f"{REMOTE_CONF} 2>/dev/null; nginx -t >/dev/null 2>&1")
            sys.exit("NGINX SYNTAX FAILED — бэкап конфига восстановлен, деплой прерван")

        # 3. атомарная подмена каталога + reload одной командой (окно ~мс)
        ts = time.strftime("%Y%m%d_%H%M%S")
        old = f"{REMOTE_LIVE}.old-{ts}"
        code, out, err = run(
            c,
            f"mv {REMOTE_LIVE} {old} && mv {REMOTE_STAGE} {REMOTE_LIVE} && "
            f"systemctl reload nginx && echo SWAP_OK",
            timeout=120,
        )
        if "SWAP_OK" not in out:
            print(f"подмена не удалась, откатываю…\n{err[:300]}")
            run(c, f"rm -rf {REMOTE_LIVE}; mv {old} {REMOTE_LIVE} 2>/dev/null; "
                   "cp $(ls -t /root/nginx-homotext.bak-* 2>/dev/null | head -1) "
                   f"{REMOTE_CONF} 2>/dev/null; nginx -t >/dev/null 2>&1; systemctl reload nginx")
            sys.exit("SWAP FAILED — откат выполнен")
        print(f"swap + reload OK (старое: {old})")

        # 4. проверка живых маршрутов
        time.sleep(2)
        failed = verify_live(c)
        if failed:
            print(f"\n!! ПРОВЕРКИ НЕ ПРОШЛИ ({len(failed)}): {failed}")
            print(f"откат: ssh {USER}@{HOST} 'rm -rf {REMOTE_LIVE}; mv {old} {REMOTE_LIVE}; "
                  "systemctl reload nginx'")
            sys.exit(1)
        print(f"\nротация: старую версию можно удалить — rm -rf {old}")
    finally:
        c.close()
    print("\nFRONTEND DEPLOY DONE")

    if "--indexnow" in sys.argv:
        print("IndexNow ping…")
        subprocess.run(
            [sys.executable, os.path.join(BASE, "scripts", "indexnow.py")],
            cwd=BASE,
        )
