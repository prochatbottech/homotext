# HomoText MCP

MCP-сервер для текстовой студии HomoText: ИИ-ассистенты (Claude, Cursor, MiMoCode и др.) вызывают инструменты напрямую.

## Инструменты

| Инструмент | Что делает | Тариф |
|---|---|---|
| `humanize` | очеловечить текст (убрать следы ИИ) | бесплатный тир |
| `paraphrase` | перефразировать | подписка |
| `summarize` | сжать текст | подписка |
| `expand` | расширить текст | подписка |
| `generate` | сгенерировать на тему | подписка |
| `detect` | оценка ИИ 0–100% + причины | подписка |
| `grammar` | исправить грамматику | подписка |
| `status` | баланс токенов и статус подписки | — |

## Получить ключ

1. Войдите на сайт → **Аккаунт** → блок **«API-ключ (MCP)»** → «Создать ключ».
2. Скопируйте ключ (показывается один раз). Хранится хэш, полный ключ виден только при создании/ротации.

## Запуск (stdio)

```bash
pip install mcp httpx
HOMOTEXT_API_KEY=hk_... python server.py
```

Или через `mcp run`:

```bash
mcp run server.py
```

Env:
- `HOMOTEXT_BASE_URL` — бэкенд, по умолчанию `https://homotext.ru`.
- `HOMOTEXT_API_KEY` — ключ из кабинета.

## Подключение к Claude Desktop

`claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "homotext": {
      "command": "python",
      "args": ["<путь>/mcp/server.py"],
      "env": {
        "HOMOTEXT_API_KEY": "hk_..."
      }
    }
  }
}
```

## Публикация (позже)

```bash
pip install homotext-mcp
homotext-mcp
```
