# -*- coding: utf-8 -*-
"""Выкладка микросервиса детектора ИИ (ONNX) на VPS.

Идемпотентно: заливает detector/{main.py,download_model.py,requirements.txt},
поднимает venv, ставит зависимости, скачивает модель с HuggingFace, ставит и
запускает systemd-юнит homotext-detector (127.0.0.1:8005), проверяет /health и /score.

Порт 8005 слушает только localhost — наружу не торчит.
"""

import os
import sys
import time

import paramiko
from dotenv import load_dotenv

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(os.path.join(BASE, ".env"))

HOST = os.environ.get("SSH_HOST", "")
USER = os.environ.get("SSH_USER", "root")
PASSWORD = os.environ.get("SSH_PASSWORD", "")
if not HOST:
    sys.exit("SSH_HOST не задан — добавь его в .env (см. .env.example)")
if not PASSWORD:
    sys.exit("SSH_PASSWORD не задан добавь его в .env (см. .env.example)")

REMOTE_DIR = "/opt/homotext-detector"
DETECTOR = os.path.join(BASE, "detector")
SERVICE_SRC = os.path.join(BASE, "deploy", "homotext-detector.service")
SERVICE_DST = "/etc/systemd/system/homotext-detector.service"


def connect():
    c = paramiko.SSHClient()
    c.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    c.connect(HOST, username=USER, password=PASSWORD, timeout=20, banner_timeout=20)
    c.get_transport().set_keepalive(30)
    return c


def run(c, cmd, timeout=300, check=True):
    _in, out, err = c.exec_command(cmd, timeout=timeout)
    stdout = out.read().decode("utf-8", "replace")
    stderr = err.read().decode("utf-8", "replace")
    rc = out.channel.recv_exit_status()
    if stdout.strip():
        print(stdout.rstrip())
    if stderr.strip():
        print(stderr.rstrip())
    if check and rc != 0:
        raise RuntimeError(f"cmd failed rc={rc}: {cmd}")
    return stdout


def main():
    c = connect()
    try:
        run(c, f"mkdir -p {REMOTE_DIR}/model")

        sftp = c.open_sftp()
        for name in ("main.py", "download_model.py", "requirements.txt"):
            sftp.put(os.path.join(DETECTOR, name), f"{REMOTE_DIR}/{name}")
            print("upload", name)
        sftp.put(SERVICE_SRC, SERVICE_DST)
        print("upload service unit")
        sftp.close()

        # venv + зависимости
        run(
            c,
            f"[ -d {REMOTE_DIR}/venv ] || python3 -m venv {REMOTE_DIR}/venv",
            check=False,
        )
        run(c, f"{REMOTE_DIR}/venv/bin/pip install --quiet -r {REMOTE_DIR}/requirements.txt")
        print("deps installed")

        # модель с HuggingFace
        run(c, f"cd {REMOTE_DIR} && {REMOTE_DIR}/venv/bin/python download_model.py", timeout=600)
        print("model ready")

        # systemd
        run(c, "systemctl daemon-reload")
        run(c, "systemctl enable homotext-detector")
        run(c, "systemctl restart homotext-detector")
        time.sleep(4)
        run(c, "systemctl is-active homotext-detector")

        # health + score
        health = run(c, "curl -s --max-time 10 http://127.0.0.1:8005/health")
        print("health:", health.strip())
        score = run(
            c,
            "curl -s --max-time 20 -X POST http://127.0.0.1:8005/score "
            "-H 'Content-Type: application/json' "
            "-d '{\"text\": \"В современном мире цифровизация играет ключевую роль. Таким образом следует отметить важность подхода.\"}'",
        )
        print("score:", score.strip())

        print("\nDETECTOR DEPLOY DONE")
    finally:
        c.close()


if __name__ == "__main__":
    main()
