"""Пайплайн PRO+: чанкинг + трёхэтапный рерайт через RouterAI + локальный скоринг.

Порядок на документ:
  A) деконструкция чанка в «сухой» список тезисов (DeepSeek V4 Pro);
  B) основной академический рерайт (Claude Sonnet, кэш промпта, маска ритма);
  C) локальная оценка «машинности»;
  D) точечный fallback «красных» чанков (Qwen4 Max) с выбором min(claude,qwen).

Пользователь платит один раз за входные знаки (списание — в lib/quota.py), ретраи
и fallback не тарифицируются дополнительно. Пайплайн ничего не списывает сам —
reserve/commit/release делает вызывающий (app.py).
"""

import re

from lib.config import (
    PRO_PLUS_MODEL_EXTRACT,
    PRO_PLUS_MODEL_PRIMARY,
    PRO_PLUS_MODEL_FALLBACK,
    PRO_PLUS_CHUNK_MIN_CHARS,
    PRO_PLUS_CHUNK_MAX_CHARS,
    PRO_PLUS_DETECTOR_THRESHOLD,
    PRO_PLUS_MAX_FALLBACK_RATIO,
)
from lib.quota import normalize_text
from lib.static_prompt import STATIC_ACADEMIC_SYSTEM_PROMPT
from lib.routerai import RouterAIClient, RouterAIError
from lib.local_detector import LocalDetectorClient

try:
    from razdel import sentenize
except Exception:  # pragma: no cover — только если razdel не установлен
    sentenize = None


# --- Якоря (числа, проценты, ссылки, аббревиатуры, формулы) ---
_ANCHOR_RE = re.compile(
    r"\([А-ЯЁA-Z][А-Яа-яЁёA-Za-z.\- ]+,\s*\d{4}\)"  # (Иванов, 2025)
    r"|\[\d+(?:[–\-–]\d+)?(?:,\s*\d+)*\]"           # [12], [12–14], [1,2]
    r"|\d+(?:[.,]\d+)?\s*%"                          # 14,5%
    r"|\d{4}\s*г\.?"                                 # 2026 г.
    r"|\b[А-ЯЁ]{2,}\b"                               # ВВП, РФ (кириллические аббревиатуры)
    r"|\b[A-Z]{2,}\b"                                # EBITDA, CPI
    r"|\d+(?:[.,]\d+)?"                              # 45, 3.14, 1 000
)

MASKS = (
    "Начни абзац сразу с эмпирического факта или тезиса, без вводных слов. "
    "Используй одно развёрнутое сложноподчинённое предложение (25–35 слов) и "
    "заверши абзац коротким выводом на 6–9 слов.",
    "Переведи пассивные конструкции в активные действия экономических агентов, "
    "регуляторов или институтов. Чередуй предложения средней длины (14–18 слов), "
    "исключи вводные связки в начале фраз.",
    "Выноси следствие или результат в первую часть предложения, а фактор-причину — "
    "во вторую. Используй уточняющие вставки через тире вместо однотипных причастных оборотов.",
)

_EXTRACT_SYSTEM = (
    "Ты — аналитический помощник. Преврати текст в сухой нумерованный список фактов, "
    "тезисов и причинно-следственных связей. Без художественных связок и канцелярита. "
    "Сохрани ВСЕ числа, проценты, даты, ссылки, термины и аббревиатуры точно как в "
    "оригинале. Отвечай только списком, без пояснений и заголовков."
)


def _canonical(s: str) -> str:
    return re.sub(r"\s+", "", (s or "")).lower()


class TextPreprocessor:
    def __init__(self, min_chars: int = None, max_chars: int = None):
        self.min_chars = min_chars or PRO_PLUS_CHUNK_MIN_CHARS
        self.max_chars = max_chars or PRO_PLUS_CHUNK_MAX_CHARS

    def chunk(self, text: str) -> list[str]:
        """Разбить на чанки по границам предложений (без разрыва предложения)."""
        norm = normalize_text(text)
        if not norm:
            return []
        if len(norm) <= self.max_chars:
            return [norm]

        chunks: list[str] = []
        buf = ""
        for sent in self._sentences(norm):
            candidate = (buf + " " + sent).strip()
            if buf and len(candidate) > self.max_chars:
                chunks.append(buf)
                buf = sent
            else:
                buf = candidate
        if buf:
            chunks.append(buf)
        return chunks

    def _sentences(self, text: str) -> list[str]:
        if sentenize is not None:
            return [s.text for s in sentenize(text)]
        # Фолбэк без razdel: грубо по концу предложения.
        return [s for s in re.split(r"(?<=[.!?…])\s+", text) if s.strip()]

    def extract_anchors(self, text: str) -> list[str]:
        seen: set[str] = set()
        out: list[str] = []
        for m in _ANCHOR_RE.finditer(text or ""):
            anchor = m.group(0).strip()
            key = _canonical(anchor)
            if key and key not in seen:
                seen.add(key)
                out.append(anchor)
        return out

    def verify_anchors(self, original: str, final: str) -> list[str]:
        """Якоря исходника, отсутствующие в итоговом тексте."""
        canon_final = _canonical(final)
        return [a for a in self.extract_anchors(original) if _canonical(a) not in canon_final]


class ProPlusPipeline:
    def __init__(self, router: RouterAIClient = None, detector: LocalDetectorClient = None):
        self.router = router
        self.detector = detector
        self._owns_router = router is None
        self._owns_detector = detector is None
        self.preprocessor = TextPreprocessor()

    async def process(self, text: str) -> dict:
        router = self.router or RouterAIClient()
        detector = self.detector or LocalDetectorClient()
        try:
            return await self._process(text, router, detector)
        finally:
            if self._owns_router:
                await router.close()

    async def _process(self, text: str, router, detector) -> dict:
        pre = self.preprocessor
        norm = normalize_text(text)
        chunks = pre.chunk(norm)
        all_anchors = pre.extract_anchors(norm)

        chunks_total = len(chunks)
        fallback_chunks = 0
        max_fallback = int(chunks_total * PRO_PLUS_MAX_FALLBACK_RATIO)
        # Один «красный» чанк в документе из одного чанка всё равно можно
        # переписать — иначе короткий текст никогда не чинился бы.
        if chunks_total and max_fallback == 0:
            max_fallback = 1
        models_used: dict[str, dict] = {}
        output_parts: list[str] = []
        prev_tail = ""

        for idx, chunk in enumerate(chunks):
            mask = MASKS[idx % len(MASKS)]
            anchors = pre.extract_anchors(chunk)

            # Этап A — деконструкция (DeepSeek).
            thesis, ext_meta = await self._extract(router, chunk, anchors)
            self._accumulate(models_used, PRO_PLUS_MODEL_EXTRACT, ext_meta)

            # Этап B — основной рерайт (Claude), с фолбэком на Qwen при сбое.
            primary, primary_meta = await self._primary(router, mask, prev_tail, thesis, anchors)
            self._accumulate(models_used, PRO_PLUS_MODEL_PRIMARY, primary_meta)

            # Этап C — локальный скоринг.
            claude_score, _source = await detector.score(primary)
            final = primary

            # Этап D — точечный fallback «красных» зон (Qwen).
            if claude_score > PRO_PLUS_DETECTOR_THRESHOLD and fallback_chunks < max_fallback:
                qwen, qwen_meta = await self._fallback(router, mask, prev_tail, thesis, anchors)
                self._accumulate(models_used, PRO_PLUS_MODEL_FALLBACK, qwen_meta)
                qwen_score, _ = await detector.score(qwen)
                if qwen_score < claude_score:
                    final = qwen
                fallback_chunks += 1

            output_parts.append(final)
            prev_tail = self._tail(final)

        result_text = "\n\n".join(output_parts).strip()
        missing = pre.verify_anchors(norm, result_text)
        total_cost = sum(e["cost"] for e in models_used.values() if e.get("cost"))

        return {
            "text": result_text,
            "chunks_total": chunks_total,
            "fallback_chunks": fallback_chunks,
            "models_used": models_used,
            "estimated_cost_rub": round(total_cost, 6) if total_cost else None,
            "anchors_missing": missing,
            "anchors_total": len(all_anchors),
        }

    async def _extract(self, router, chunk: str, anchors: list[str]) -> tuple[str, dict]:
        user = f"Текст:\n{chunk}\n\nСохрани элементы: {', '.join(anchors) if anchors else '—'}"
        r = await router.chat(
            PRO_PLUS_MODEL_EXTRACT,
            _EXTRACT_SYSTEM,
            user,
            temperature=0.2,
            top_p=0.85,
            max_tokens=650,
            reasoning_effort="none",
            timeout=15.0,
        )
        return r["content"], r

    async def _primary(self, router, mask: str, prev_tail: str, thesis: str,
                       anchors: list[str]) -> tuple[str, dict]:
        user = self._user_prompt(mask, prev_tail, thesis, anchors)
        try:
            r = await router.messages(
                PRO_PLUS_MODEL_PRIMARY,
                STATIC_ACADEMIC_SYSTEM_PROMPT,
                user,
                temperature=0.88,
                top_p=0.92,
                max_tokens=950,
                timeout=25.0,
            )
            return r["content"], r
        except RouterAIError:
            # 429/502/503/таймаут уже отретраены в клиенте; при повторном сбое —
            # автоматический переход на Qwen с той же маской, не прерывая статью.
            return await self._fallback(router, mask, prev_tail, thesis, anchors)

    async def _fallback(self, router, mask: str, prev_tail: str, thesis: str,
                        anchors: list[str]) -> tuple[str, dict]:
        user = self._user_prompt(mask, prev_tail, thesis, anchors)
        r = await router.chat(
            PRO_PLUS_MODEL_FALLBACK,
            STATIC_ACADEMIC_SYSTEM_PROMPT,
            user,
            temperature=0.95,
            top_p=0.90,
            max_tokens=950,
            reasoning_effort="none",
            frequency_penalty=0.55,
            presence_penalty=0.35,
            timeout=25.0,
        )
        return r["content"], r

    def _user_prompt(self, mask: str, prev_tail: str, thesis: str, anchors: list[str]) -> str:
        return (
            f"МАСКА РИТМА (для этого абзаца): {mask}\n\n"
            f"Предыдущий контекст (последние предложения прошлого абзаца, для логического "
            f"перехода; сам их не переписывай):\n{prev_tail or '—'}\n\n"
            f"Тезисы для переписывания (сухой каркас):\n{thesis}\n\n"
            f"Обязательно сохрани эти элементы без искажений: "
            f"{', '.join(anchors) if anchors else '—'}"
        )

    def _tail(self, text: str) -> str:
        sents = self.preprocessor._sentences(text)
        return " ".join(sents[-2:])

    @staticmethod
    def _accumulate(bucket: dict, model: str, r: dict) -> None:
        e = bucket.setdefault(model, {"calls": 0, "prompt_tokens": 0,
                                      "completion_tokens": 0, "cached_tokens": 0, "cost": 0.0})
        e["calls"] += 1
        e["prompt_tokens"] += r.get("prompt_tokens", 0) or 0
        e["completion_tokens"] += r.get("completion_tokens", 0) or 0
        e["cached_tokens"] += r.get("cached_tokens", 0) or 0
        if r.get("cost") is not None:
            e["cost"] = round(e["cost"] + float(r["cost"]), 8)
