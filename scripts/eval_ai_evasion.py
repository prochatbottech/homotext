# -*- coding: utf-8 -*-
"""Eval-гарнесс «обхода AI-детекторов».

Прогоняет детерминированные сигналы по файлам и печатает таблицу. С флагом
`--with-llm` дополнительно зовёт детектор (через тот же DEEPSEEK-конвейер, что
использует прод), чтобы видеть итоговую смешанную оценку.

Пример:
    python scripts/eval_ai_evasion.py tests/fixtures/evasion/*.txt
    python scripts/eval_ai_evasion.py --with-llm Z:/Downloads/исх1.txt Z:/Downloads/рез1.txt
"""

import argparse
import asyncio
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from lib import ai_signals
from lib import humantext_rules
from lib import yandexgpt


def metrics_for(path: str) -> dict:
    with open(path, encoding="utf-8") as f:
        text = f.read()
    words = len(text.split())
    per1k = max(words / 1000.0, 1e-9)
    lexical = ai_signals.deterministic_ai_score(text)
    val = humantext_rules.validate(text, "economics")
    return {
        "path": os.path.basename(path),
        "words": words,
        "burstiness_cv": val["burstiness_cv"],
        "connectives_1k": round(ai_signals.count_terms(text, ai_signals.AI_CONNECTIVES) / per1k, 1),
        "impersonals_1k": round(ai_signals.count_terms(text, ai_signals.IMPERSONALS) / per1k, 1),
        "first_person_1k": round(ai_signals.count_terms(text, ai_signals.FIRST_PERSON) / per1k, 2),
        "lexical_score": lexical["score"],
        "violations": len(val["violations"]),
        "detect_score": None,
    }


async def llm_score(text: str) -> float:
    out = await yandexgpt.run_tool("detect", text)
    return out.get("score")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="+")
    ap.add_argument("--with-llm", action="store_true", help="дополнительно прогнать детектор (DEEPSEEK)")
    args = ap.parse_args()

    rows = []
    for path in args.files:
        if not os.path.isfile(path):
            print(f"пропущен (нет файла): {path}")
            continue
        row = metrics_for(path)
        if args.with_llm:
            with open(path, encoding="utf-8") as f:
                text = f.read()
            score = asyncio.run(llm_score(text))
            row["detect_score"] = round(float(score), 1) if isinstance(score, (int, float)) else None
        rows.append(row)

    headers = ["файл", "слов", "CV", "связки/1k", "безлич./1k", "1-лицо/1k", "лексика", "наруш.", "детектор"]
    fmt = "{:<22} {:>5} {:>5} {:>9} {:>10} {:>9} {:>7} {:>6} {:>8}"
    print(fmt.format(*headers))
    print("-" * 100)
    for r in rows:
        print(fmt.format(
            r["path"], r["words"], r["burstiness_cv"], r["connectives_1k"],
            r["impersonals_1k"], r["first_person_1k"], r["lexical_score"],
            r["violations"], r["detect_score"] if r["detect_score"] is not None else "—",
        ))


if __name__ == "__main__":
    main()
