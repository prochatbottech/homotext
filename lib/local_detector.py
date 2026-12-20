"""Локальная оценка «машинности» текста для пайплайна PRO+.

`LocalDetectorClient.score()` возвращает `ai_score ∈ [0, 1]` и источник оценки:
  - "local"  — ответ от локального ONNX-сервиса (LOCAL_DETECTOR_URL);
  - "fallback" — детерминированный скор lib.ai_signals (0–100 → /100), когда
                локальный сервис недоступен (не блокируем выдачу результата).

Интерфейс намеренно узкий: потом вместо детерминированного fallback можно
подставить реальный ONNX-классификатор, не трогая пайплайн.
"""

import httpx

from lib import ai_signals
from lib.config import LOCAL_DETECTOR_URL

DETECTOR_TIMEOUT = 5.0


class LocalDetectorClient:
    def __init__(self, url: str | None = None, fallback: bool = True):
        self.url = url or LOCAL_DETECTOR_URL
        self.fallback = fallback

    async def score(self, text: str) -> tuple[float, str]:
        """Вернуть (ai_score ∈ [0,1], source). None-скор не возвращаем:
        при недоступности сервиса всегда есть детерминированный fallback."""
        if self.url:
            try:
                async with httpx.AsyncClient(timeout=DETECTOR_TIMEOUT) as client:
                    resp = await client.post(self.url, json={"text": text})
                    resp.raise_for_status()
                    data = resp.json()
                raw = data.get("ai_score", data.get("score"))
                if isinstance(raw, (int, float)):
                    score = float(raw)
                    # Поддержка двух шкал: [0,1] и [0,100].
                    score = score / 100.0 if score > 1.0 else score
                    return max(0.0, min(1.0, score)), "local"
            except Exception:
                pass  # сервис недоступен — fallback ниже

        det = ai_signals.deterministic_ai_score(text)
        return float(det["score"]) / 100.0, "fallback"
