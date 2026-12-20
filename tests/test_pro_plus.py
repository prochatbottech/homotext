"""Пайплайн PRO+: чанкинг, якоря, ротация масок, fallback-роутинг.

Сетевые вызовы подменяются фейками (RouterAIClient/LocalDetectorClient), поэтому
тесты быстрые и не ходят в RouterAI.
"""

import pytest

from lib.pro_plus import TextPreprocessor, ProPlusPipeline
from lib.quota import normalize_text
from lib.config import (
    PRO_PLUS_MODEL_EXTRACT,
    PRO_PLUS_MODEL_PRIMARY,
    PRO_PLUS_MODEL_FALLBACK,
)


class FakeRouter:
    def __init__(self):
        self.chat_calls = []
        self.messages_calls = []

    async def close(self):
        pass

    async def chat(self, model, system, user, **kw):
        self.chat_calls.append(model)
        return {
            "content": f"chat:{model}",
            "prompt_tokens": 10,
            "completion_tokens": 5,
            "cached_tokens": 0,
            "cost": 0.001,
            "provider": "p",
        }

    async def messages(self, model, system, user, **kw):
        self.messages_calls.append(model)
        return {
            "content": f"msg:{model}",
            "prompt_tokens": 10,
            "completion_tokens": 5,
            "cached_tokens": 4,
            "cost": 0.002,
            "provider": "p",
        }


class FakeDetector:
    def __init__(self, scores):
        self._scores = list(scores)
        self.calls = []

    async def score(self, text):
        self.calls.append(text)
        return (self._scores.pop(0), "local") if self._scores else (0.0, "local")


# --- TextPreprocessor ---

def test_chunk_preserves_sentences():
    pre = TextPreprocessor(min_chars=10, max_chars=60)
    text = "Первое предложение. Второе предложение. Третье предложение. Четвёртое предложение."
    chunks = pre.chunk(text)
    norm = normalize_text(text)
    assert " ".join(chunks) == norm
    assert len(chunks) >= 2
    for s in pre._sentences(norm):
        assert any(s in c for c in chunks)


def test_chunk_short_text_single():
    pre = TextPreprocessor(min_chars=10, max_chars=1200)
    assert pre.chunk("короткий текст") == ["короткий текст"]


def test_extract_anchors():
    pre = TextPreprocessor()
    t = "Рост ВВП составил 3.5% в 2026 г. См. (Иванов, 2025) и [12]. EBITDA выросла."
    anchors = pre.extract_anchors(t)
    joined = " | ".join(anchors)
    assert "3.5%" in anchors
    assert "2026 г." in anchors
    assert "(Иванов, 2025)" in anchors
    assert "[12]" in anchors
    assert "ВВП" in anchors
    assert "EBITDA" in anchors


def test_verify_anchors_reports_missing():
    pre = TextPreprocessor()
    original = "Темп роста составил 4.2% в 2025 г. [7]."
    final = "Темп роста составил 4.2%. [7]."  # потеряли «2025 г.»
    missing = pre.verify_anchors(original, final)
    assert "2025 г." in missing
    assert "4.2%" not in missing


# --- ProPlusPipeline ---

async def test_pipeline_flow_and_accumulation():
    router = FakeRouter()
    detector = FakeDetector([0.1])  # Claude-скор ниже порога — без fallback
    pipe = ProPlusPipeline(router=router, detector=detector)
    result = await pipe.process("Короткий текст для одного чанка.")

    assert result["chunks_total"] == 1
    assert result["fallback_chunks"] == 0
    assert result["text"].startswith("msg:")
    assert PRO_PLUS_MODEL_EXTRACT in result["models_used"]
    assert PRO_PLUS_MODEL_PRIMARY in result["models_used"]
    assert PRO_PLUS_MODEL_FALLBACK not in result["models_used"]
    # cost = extract(0.001) + primary(0.002)
    assert result["estimated_cost_rub"] == pytest.approx(0.003, abs=1e-6)
    # кэш промпта зафиксирован (cached_tokens = 4)
    assert result["models_used"][PRO_PLUS_MODEL_PRIMARY]["cached_tokens"] == 4


async def test_pipeline_fallback_when_claude_red():
    router = FakeRouter()
    # claude=0.9 (>0.62) → fallback; qwen=0.3 (<0.9) → берём qwen.
    detector = FakeDetector([0.9, 0.3])
    pipe = ProPlusPipeline(router=router, detector=detector)
    result = await pipe.process("Короткий текст для одного чанка.")

    assert result["fallback_chunks"] == 1
    assert PRO_PLUS_MODEL_FALLBACK in result["models_used"]
    assert result["text"].startswith("chat:" + PRO_PLUS_MODEL_FALLBACK)


async def test_pipeline_keeps_claude_when_qwen_worse():
    router = FakeRouter()
    detector = FakeDetector([0.9, 0.95])  # qwen хуже — оставляем Claude
    pipe = ProPlusPipeline(router=router, detector=detector)
    result = await pipe.process("Короткий текст для одного чанка.")

    assert result["fallback_chunks"] == 1  # fallback запускался, но не выбран
    assert result["text"].startswith("msg:")


async def test_fallback_capped_by_ratio():
    router = FakeRouter()
    pipe = ProPlusPipeline(router=router, detector=FakeDetector([0.9, 0.3] * 20))
    # 5 чанков, порог 0.62, cap = int(5 * 0.40) = 2.
    pipe.preprocessor = TextPreprocessor(min_chars=30, max_chars=40)
    doc = ". ".join(
        "Предложение номер " + "слово " * 3 + "раз." for _ in range(5)
    )
    result = await pipe.process(doc)
    assert result["chunks_total"] == 5
    assert result["fallback_chunks"] == 2
