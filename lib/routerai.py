"""OpenAI-совместимый клиент RouterAI (тариф PRO+).

Два бэкенда:
  - `chat()`   — POST /chat/completions (OpenAI-формат) для DeepSeek (extract)
                 и Qwen (fallback);
  - `messages()` — POST /messages (Anthropic-формат) для Claude Sonnet, где
                 статичный системный промпт передаётся блоком `system` с
                 `cache_control: {"type": "ephemeral"}` (родная активация кэша).

Оба возвращают унифицированный dict: content, токены входа/выхода/кэша, cost.
Ретраи на 429/502/503 и таймауты (1 ретрай, backoff 1.5 с) — см. `_post`.
"""

import httpx

from lib.config import ROUTERAI_BASE_URL, ROUTERAI_API_KEY

RETRYABLE_STATUSES = {429, 502, 503}
RETRY_BACKOFF = 1.5
DEFAULT_TIMEOUT = 60.0

# Снапшот цен RouterAI (RUB/токен) для default-слагов — только для ОЦЕНКИ
# себестоимости /messages (Claude), где стоимость в рублях не возвращается.
# Источник: GET /v1/models. При смене слага модели в .env — обновить здесь.
_PRICES_RUB = {
    "deepseek/deepseek-v4-pro": {
        "prompt": 1.33833291305168e-4, "completion": 2.290523791192e-4,
        "cache_read": 3.03742712e-5, "cache_write": None,
    },
    "anthropic/claude-sonnet-4.6": {
        "prompt": 3.2543862e-4, "completion": 1.6271931e-3,
        "cache_read": 3.2543862e-5, "cache_write": 4.06798275e-4,
    },
    "qwen/qwen4-max": {
        "prompt": 1.545833445e-4, "completion": 4.637500335e-4,
        "cache_read": 7.729167225e-6, "cache_write": 1.93229180625e-4,
    },
}


def _estimate_cost_rub(model: str, usage: dict) -> float | None:
    """Себестоимость в рублях из токенов (для /messages, где cost не отдаётся)."""
    prices = _PRICES_RUB.get(model)
    if not prices:
        return None
    input_tokens = usage.get("input_tokens", 0) or 0
    cache_read = usage.get("cache_read_input_tokens", 0) or 0
    cache_write = usage.get("cache_creation_input_tokens", 0) or 0
    non_cached = max(0, input_tokens - cache_read - cache_write)
    output = usage.get("output_tokens", 0) or 0

    cost = non_cached * prices["prompt"] + output * prices["completion"]
    cost += cache_read * prices["cache_read"]
    if prices["cache_write"] is not None:
        cost += cache_write * prices["cache_write"]
    return round(cost, 8)


class RouterAIError(Exception):
    pass


class RouterAIClient:
    def __init__(self, base_url: str = None, api_key: str = None, timeout: float = DEFAULT_TIMEOUT):
        self._client = httpx.AsyncClient(
            base_url=base_url or ROUTERAI_BASE_URL,
            headers={"Authorization": f"Bearer {api_key or ROUTERAI_API_KEY}"},
            timeout=timeout,
        )

    async def close(self) -> None:
        await self._client.aclose()

    async def _post(self, path: str, payload: dict, *, timeout: float) -> dict:
        """POST с одним ретраем на 429/502/503 и таймауты."""
        last_exc: Exception | None = None
        for attempt in (1, 2):
            try:
                resp = await self._client.post(path, json=payload, timeout=timeout)
                if resp.status_code in RETRYABLE_STATUSES and attempt == 1:
                    last_exc = RouterAIError(f"{path}: HTTP {resp.status_code}")
                    await _sleep(RETRY_BACKOFF)
                    continue
                resp.raise_for_status()
                return resp.json()
            except httpx.TimeoutException as exc:
                last_exc = exc
                if attempt == 1:
                    await _sleep(RETRY_BACKOFF)
                    continue
                raise RouterAIError(f"{path}: timeout") from exc
            except httpx.HTTPStatusError as exc:
                raise RouterAIError(
                    f"{path}: HTTP {exc.response.status_code}: {exc.response.text[:300]}"
                ) from exc
        raise last_exc or RouterAIError(f"{path}: retry exhausted")

    async def chat(
        self,
        model: str,
        system: str,
        user: str,
        *,
        temperature: float = 1.0,
        top_p: float = 1.0,
        max_tokens: int = 950,
        reasoning_effort: str | None = None,
        frequency_penalty: float | None = None,
        presence_penalty: float | None = None,
        service_tier: str | None = None,
        timeout: float = 25.0,
    ) -> dict:
        payload: dict = {
            "model": model,
            "temperature": temperature,
            "top_p": top_p,
            "max_tokens": max_tokens,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
        }
        if reasoning_effort is not None:
            payload["reasoning_effort"] = reasoning_effort
        if frequency_penalty is not None:
            payload["frequency_penalty"] = frequency_penalty
        if presence_penalty is not None:
            payload["presence_penalty"] = presence_penalty
        if service_tier is not None:
            payload["service_tier"] = service_tier

        data = await self._post("/chat/completions", payload, timeout=timeout)
        choice = data["choices"][0]
        usage = data.get("usage", {})
        details = usage.get("prompt_tokens_details", {})
        return {
            "content": (choice["message"].get("content") or "").strip(),
            "prompt_tokens": usage.get("prompt_tokens", 0),
            "completion_tokens": usage.get("completion_tokens", 0),
            "cached_tokens": details.get("cached_tokens", 0),
            "cost": usage.get("cost"),
            "provider": data.get("provider"),
        }

    async def messages(
        self,
        model: str,
        system: str,
        user: str,
        *,
        temperature: float = 0.88,
        top_p: float = 0.92,
        max_tokens: int = 950,
        reasoning_effort: str | None = "none",
        cache_system: bool = True,
        timeout: float = 25.0,
    ) -> dict:
        """Anthropic Messages-формат; `cache_system` помечает статичный промпт
        для кэша (`cache_control: ephemeral`).

        `reasoning_effort="none"` обязателен: claude-sonnet-4.6 — reasoning-модель,
        без флага уходит в «thinking» и сжигает max_tokens без текста.
        """
        system_block: dict = {"type": "text", "text": system}
        if cache_system:
            system_block["cache_control"] = {"type": "ephemeral"}

        payload: dict = {
            "model": model,
            "max_tokens": max_tokens,
            "temperature": temperature,
            "top_p": top_p,
            "system": [system_block],
            "messages": [{"role": "user", "content": user}],
        }
        if reasoning_effort is not None:
            payload["reasoning_effort"] = reasoning_effort

        data = await self._post("/messages", payload, timeout=timeout)
        content = data.get("content") or []
        text = ""
        for block in content:
            if isinstance(block, dict) and block.get("type") == "text":
                text += block.get("text", "")
            elif isinstance(block, str):
                text += block
        usage = data.get("usage", {})
        # Стоимость /messages в рублях не возвращается (meta есть не всегда) —
        # считаем оценку из токенов по снапшоту цен.
        cost = _estimate_cost_rub(model, usage)
        return {
            "content": text.strip(),
            "prompt_tokens": usage.get("input_tokens", 0),
            "completion_tokens": usage.get("output_tokens", 0),
            "cached_tokens": usage.get("cache_read_input_tokens", 0),
            "cache_write_tokens": usage.get("cache_creation_input_tokens", 0),
            "cost": cost,
            "provider": data.get("provider"),
        }


async def _sleep(seconds: float) -> None:
    import asyncio

    await asyncio.sleep(seconds)
