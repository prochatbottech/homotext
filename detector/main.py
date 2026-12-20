"""Микросервис локальной оценки «машинности» русского текста (ONNX, CPU).

Модель: toiletsandpaper/russian-ai-text-detector-modernbert (apache-2.0),
int8-ONNX (~36 МБ). Метки [human, ai]; на вход идут input_ids + attention_mask,
выход — logits → softmax → вероятность класса «ai».

Контракт с HomoText (lib/local_detector.py):
  POST /score  {"text": "..."}  ->  {"ai_score": 0.0..1.0, "label": "ai"|"human"}
  GET  /health                   ->  {"status": "ok", "model": "..."}
"""

import os

import numpy as np
import onnxruntime as ort
from fastapi import FastAPI
from pydantic import BaseModel
from tokenizers import Tokenizer

MODEL_DIR = os.getenv(
    "DETECTOR_MODEL_DIR", os.path.join(os.path.dirname(os.path.abspath(__file__)), "model")
)
MODEL_FILE = os.getenv("DETECTOR_MODEL_FILE", "model_int8.onnx")
MAX_LEN = int(os.getenv("DETECTOR_MAX_LEN", "512"))
THRESHOLD = float(os.getenv("DETECTOR_THRESHOLD", "0.5"))

app = FastAPI(title="HomoText AI Detector")

_tok = Tokenizer.from_file(os.path.join(MODEL_DIR, "tokenizer.json"))
_tok.enable_truncation(max_length=MAX_LEN)
_tok.no_padding()
_sess = ort.InferenceSession(
    os.path.join(MODEL_DIR, MODEL_FILE), providers=["CPUExecutionProvider"]
)


class ScoreRequest(BaseModel):
    text: str


@app.get("/health")
def health():
    return {"status": "ok", "model": MODEL_FILE, "max_len": MAX_LEN}


@app.post("/score")
def score(req: ScoreRequest):
    text = (req.text or "").strip()
    if not text:
        return {"ai_score": 0.0, "label": "human"}

    ids = _tok.encode(text).ids[:MAX_LEN]
    input_ids = np.array([ids], dtype=np.int64)
    attention_mask = np.ones_like(input_ids)
    logits = _sess.run(None, {"input_ids": input_ids, "attention_mask": attention_mask})[0][0]

    exp = np.exp(logits - logits.max())
    probs = exp / exp.sum()
    ai = float(probs[1])  # id2label: 0=human, 1=ai
    return {"ai_score": round(ai, 4), "label": "ai" if ai >= THRESHOLD else "human"}
