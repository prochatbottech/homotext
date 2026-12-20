"""Скачать модель детектора с HuggingFace в каталог `model/` рядом со скриптом.

Модель: toiletsandpaper/russian-ai-text-detector-modernbert (apache-2.0).
Нужны: tokenizer.json, config.json, model_int8.onnx (~36 МБ).
"""

import os
import urllib.request

MODEL_ID = os.getenv("DETECTOR_MODEL_ID", "toiletsandpaper/russian-ai-text-detector-modernbert")
FILES = ["tokenizer.json", "config.json", "model_int8.onnx"]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "model")


def download(name: str) -> None:
    dst = os.path.join(OUT, name)
    if os.path.exists(dst) and os.path.getsize(dst) > 0:
        print("skip (exists)", name)
        return
    url = f"https://huggingface.co/{MODEL_ID}/resolve/main/{name}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=300) as r, open(dst, "wb") as fh:
        while True:
            chunk = r.read(1 << 20)
            if not chunk:
                break
            fh.write(chunk)
    print("downloaded", name, f"{os.path.getsize(dst) / 1e6:.1f} MB")


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    for f in FILES:
        download(f)


if __name__ == "__main__":
    main()
