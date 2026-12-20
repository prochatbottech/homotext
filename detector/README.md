# HomoText AI Detector (ONNX, CPU)

Микросервис локальной оценки «машинности» русского текста для тарифа PRO+.
К нему обращается `lib/local_detector.py` (`LOCAL_DETECTOR_URL`, по умолчанию
`http://localhost:8005/score`); при недоступности пайплайн откатывается на
детерминированный скор `lib/ai_signals.py`.

## Модель

`toiletsandpaper/russian-ai-text-detector-modernbert` (apache-2.0) —
classifier `[human, ai]` на базе `deepvk/RuModernBERT-small`, обучен на русском
датасете `iitolstykh/LLMTrace_classification` (accuracy 0.9635, ROC AUC 0.993).
Используется int8-ONNX (~36 МБ), инференс на CPU через `onnxruntime`.

## API

```
GET  /health  ->  {"status":"ok","model":"model_int8.onnx","max_len":512}
POST /score   {"text":"..."}  ->  {"ai_score":0.0..1.0,"label":"ai"|"human"}
```

## Запуск

```bash
python -m venv venv
venv/Scripts/activate            # Windows;  source venv/bin/activate — Linux/macOS
pip install -r requirements.txt
python download_model.py         # скачает tokenizer/config/model_int8.onnx в ./model
uvicorn main:app --host 127.0.0.1 --port 8005
```

На VPS разворачивается скриптом `deploy/deploy_detector.py`
(systemd-юнит `deploy/homotext-detector.service`, слушает только localhost).
