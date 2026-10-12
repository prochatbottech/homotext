# -*- coding: utf-8 -*-
"""Сборка пакета расширения для загрузки в Chrome Web Store.

Запуск: python extension/tools/package.py
Результат: dist/homotext-extension-<version>.zip  (manifest.json в корне архива)

В пакет НЕ попадает каталог tools/ — это наше вспомогательное окружение,
хранилище его не должно видеть.
"""
import json
import os
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
EXT = os.path.dirname(HERE)
ROOT = os.path.dirname(EXT)
DIST = os.path.join(ROOT, "dist")

EXCLUDE_DIRS = {"tools", "__pycache__"}


def collect() -> list[str]:
    files = []
    for dirpath, dirnames, filenames in os.walk(EXT):
        dirnames[:] = [d for d in dirnames if d not in EXCLUDE_DIRS]
        for name in filenames:
            full = os.path.join(dirpath, name)
            files.append(full)
    return sorted(files)


def main() -> None:
    with open(os.path.join(EXT, "manifest.json"), encoding="utf-8") as f:
        manifest = json.load(f)
    version = manifest["version"]

    os.makedirs(DIST, exist_ok=True)
    out = os.path.join(DIST, f"homotext-extension-{version}.zip")

    files = collect()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:
        for path in files:
            zf.write(path, os.path.relpath(path, EXT).replace(os.sep, "/"))

    with zipfile.ZipFile(out) as zf:
        names = sorted(zf.namelist())
        assert "manifest.json" in names, "manifest.json должен лежать в корне архива"
        bad = [n for n in names if n.startswith("tools/")]
        assert not bad, f"в пакет попали лишние файлы: {bad}"

    print(f"{os.path.relpath(out, ROOT)}  ({os.path.getsize(out)} bytes)")
    for n in names:
        print(f"  {n}")


if __name__ == "__main__":
    main()
