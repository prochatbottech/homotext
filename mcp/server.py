"""HomoText MCP-сервер: 7 инструментов текстовой студии + статус аккаунта.

Конфиг (env):
  HOMOTEXT_BASE_URL — бэкенд (по умолчанию https://homotext.ru)
  HOMOTEXT_API_KEY — долгоживущий ключ из кабинета (/account → «API-ключ (MCP)»)

Запуск (stdio): `python server.py` или `mcp run server.py`.
"""

import os

import httpx
from mcp.server.fastmcp import FastMCP

BASE = os.getenv("HOMOTEXT_BASE_URL", "https://homotext.ru").rstrip("/")
KEY = os.getenv("HOMOTEXT_API_KEY", "")

mcp = FastMCP("homotext")


def _headers():
    return {"Authorization": f"Bearer {KEY}", "Content-Type": "application/json"}


def _run_tool(
    tool: str,
    text: str = "",
    style: str | None = None,
    extra_instruction: str | None = None,
    topic: str | None = None,
    discipline: str | None = None,
) -> dict:
    body = {"tool": tool, "text": text}
    if style:
        body["style"] = style
    if extra_instruction:
        body["extra_instruction"] = extra_instruction
    if topic:
        body["topic"] = topic
    if discipline:
        body["discipline"] = discipline
    r = httpx.post(f"{BASE}/api/humanize", json=body, headers=_headers(), timeout=180)
    if r.status_code == 401:
        raise RuntimeError("HomoText: ключ недействителен (проверьте HOMOTEXT_API_KEY)")
    if r.status_code == 402:
        try:
            detail = r.json().get("detail", "")
        except Exception:
            detail = ""
        raise RuntimeError(f"HomoText: {detail or 'нужна подписка или пополнение токенов'}")
    if r.status_code == 429:
        raise RuntimeError("HomoText: слишком много запросов, попробуйте позже")
    if r.status_code != 200:
        raise RuntimeError(f"HomoText: HTTP {r.status_code}")
    return r.json()


@mcp.tool()
def humanize(
    text: str,
    style: str = "student",
    extra_instruction: str | None = None,
    discipline: str | None = None,
) -> str:
    """Очеловечить текст: убрать следы ИИ, штампы и машинный ритм, сохранив смысл.

    discipline (опционально) — предметная область для стилометрических правил:
    law | economics | tech_it | medicine | humanities | natural_sciences.
    """
    return _run_tool("humanize", text, style, extra_instruction, discipline=discipline)["humanized"]


@mcp.tool()
def paraphrase(text: str, style: str = "student") -> str:
    """Перефразировать текст (доступно при активной подписке)."""
    return _run_tool("paraphrase", text, style)["humanized"]


@mcp.tool()
def summarize(text: str) -> str:
    """Сжать текст до краткой выжимки (доступно при активной подписке)."""
    return _run_tool("summarize", text)["humanized"]


@mcp.tool()
def expand(text: str) -> str:
    """Расширить текст, раскрыв мысль (доступно при активной подписке)."""
    return _run_tool("expand", text)["humanized"]


@mcp.tool()
def generate(topic: str) -> str:
    """Сгенерировать текст на тему (доступно при активной подписке)."""
    return _run_tool("generate", text=topic, topic=topic)["humanized"]


@mcp.tool()
def detect(text: str) -> str:
    """Проверить, написан ли текст ИИ: оценка 0–100% и причины (ориентировочно)."""
    r = _run_tool("detect", text)
    lines = [f"Вероятность ИИ: {r.get('score', '?')}%"]
    reasons = r.get("reasons") or []
    if reasons:
        lines.append("Причины:")
        lines += [f"- {x}" for x in reasons]
    lines.append("(оценка ориентировочная, не вердикт)")
    return "\n".join(lines)


@mcp.tool()
def grammar(text: str) -> str:
    """Исправить грамматику и стиль (доступно при активной подписке)."""
    r = _run_tool("grammar", text)
    out = [r.get("humanized") or ""]
    issues = r.get("issues") or []
    if issues:
        out.append("")
        out.append("Правки:")
        for i in issues:
            line = f"- {i.get('from')} → {i.get('to')}"
            if i.get("reason"):
                line += f" ({i.get('reason')})"
            out.append(line)
    return "\n".join(out).strip()


@mcp.tool()
def status() -> str:
    """Баланс токенов, остаток бесплатных попыток и статус подписки."""
    r = httpx.get(f"{BASE}/api/subscription-status", headers=_headers(), timeout=60)
    if r.status_code != 200:
        raise RuntimeError(f"HomoText: HTTP {r.status_code}")
    s = r.json()
    return (
        f"Статус: {s.get('status')}\n"
        f"Активная подписка: {s.get('active')}\n"
        f"Баланс токенов: {s.get('tokens_balance')}\n"
        f"Бесплатных попыток осталось: {s.get('free_remaining')}\n"
        f"Потрачено токенов всего: {s.get('spent')}"
    )


def main():
    mcp.run(transport="stdio")


if __name__ == "__main__":
    main()
