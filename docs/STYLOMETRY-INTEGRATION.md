# HomoText — интеграция стилометрических правил корпуса в гуманизатор

> Техническое описание фичи. Калибровка — по до-нейросетевому корпусу (756 рефератов
> 1996–2001, 4.2 млн слов). Статус: реализовано, задеплоено, покрыто тестами.

## 1. Назначение

Гуманизатор (`/api/humanize`, `tool=humanize`) подмешивает в системный промпт
эмпирические **стилометрические правила** из корпуса. Правила отбираются по
**дисциплине** (авто-детект или явный параметр) и **стилю**; результат проходит
**пост-валидатор** (burstiness + повторы AI-клише) с одним ретраем при нарушении.

Артефакт: 11 правил (`prompt_injection` + `trigger` + `intensity_weight` +
`safety_cap` + `discipline_tags`), 6 дисциплинарных профилей, `global_targets`,
`ai_cliche_frequency_caps`. Источник: `lib/humantext_rules.json`.

## 2. Место в конвейере

```
POST /api/humanize {text, style, discipline?}
  → api_humanize  (валидация discipline ∈ DISCIPLINES, иначе 400)     [app.py]
  → run_tool_for_user(..., discipline=...)                            [lib/core.py]
  → humanize(text, style, extra, discipline)                          [lib/yandexgpt.py]
      • если discipline is None и стиль академический → detect_discipline(text)
      • build_system_prompt(style, extra, discipline)
           = стиль-промпт + extra + «СТИЛОМЕТРИЧЕСКИЙ ПРОФИЛЬ» (для академических стилей)
      • _call(system, text) → ответ модели
      • validate(result) → если not passed: corrective → ещё один _call (ретрай)
      • _post_process(result, noise) → шум-инъекции
  → HumanizeResponse
```

Инвариант: **валидация — до шум-инъекций** (опечатки/гомоглифы исказили бы метрики).

## 3. Состав изменений

| Файл | Тип | Роль |
|---|---|---|
| `lib/humantext_rules.json` | новый | Артефакт правил (источник истины) |
| `lib/humantext_rules.py` | новый | Загрузка, детект дисциплины, выбор правил, сборка блока, валидатор |
| `lib/yandexgpt.py` | изменён | `build_system_prompt(..., discipline)`, авто-детект, `humanize(...) + ретрай` |
| `lib/core.py` | изменён | `run_tool_for_user(..., discipline)`, `humanize_for_user(..., discipline)` |
| `app.py` | изменён | `HumanizeRequest.discipline` + валидация + прокидка |
| `mcp/server.py` | изменён | опциональный `discipline` в MCP-инструменте `humanize` |
| `deploy/deploy_backend_full.py` | изменён | JSON в списке файлов + `py_compile` только для `.py` |
| `tests/test_humantext_rules.py` | новый | 17 тестов (детект, селект, валидатор, авто-детект в конвейере) |
| `tests/test_core.py` | изменён | заглушка `humanize` принимает `discipline` |

## 4. Структура артефакта (`humantext_rules.json`)

- `global_targets` — целевой ритм: `mean_sentence_length_words 20.11`,
  `burstiness_cv_min 0.72`, `short_sentences_le7_words_pct 16.27`,
  `long_sentences_ge30_words_pct 16.50`, плотность скобок/тире.
- `ai_cliche_frequency_caps_per_1k_words` — 10 клише с лимитами
  («таким образом» 0.438, «следует отметить» 0.049, «в заключение» 0.015 и т.д.).
- `discipline_profiles` — 6 дисциплин × метрики (средняя длина, CV, доля
  коротких/длинных, «я» на 1000 слов, скобки).
- `rules[11]` — `id`, `layer` (syntax/lexicon/discourse/cognitive/micro_imperfection),
  `scope` (cross-domain/domain-specific), `discipline_tags`
  (`#universal`,`#law`,…), `prompt_injection`, `trigger`, `intensity_weight`
  (0.78–0.96), `safety_cap`.

## 5. Модуль `lib/humantext_rules.py`

Константы: `DISCIPLINES = (law, economics, tech_it, medicine, humanities, natural_sciences)`,
`ACADEMIC_STYLES = {academic, student, school}`.

- **`detect_discipline(text) -> str | None`** — считает попадания ключевых
  словоформ по каждой дисциплине (регэксп с границей слова слева
  `(?<![а-яёa-z])`); возвращает лучшую, если **≥2 попадания и строго больше
  второго**, иначе `None` (консервативно, без ложных срабатываний).
- **`select_rules(discipline, style)`** — `[]`, если `style ∉ ACADEMIC_STYLES`;
  иначе правила с `#universal` **или** тегом дисциплины; сортировка по
  `intensity_weight` desc. Тег нормализуется (`#law`→`law`); неизвестная
  дисциплина → только universal.
- **`build_stylometric_block(discipline, style, max_rules=6)`** — `""`, если правил
  нет; иначе заголовок + строка целевого ритма из `global_targets` + до 6 правил
  (`prompt_injection` + «(ограничение: safety_cap)»).
- **`validate(text, discipline=None)`** — режет на предложения
  `(?<=[.!?…])\s+`; считает `mean_sent_len`, `burstiness_cv = std/mean`,
  `short_pct ≤7 слов`, `long_pct ≥30 слов`. Нарушения: `CV < 0.72` («ровный ритм»)
  и **повтор клише ≥2 раз** (или одиночное «подводя итог»/«в заключение»).
  Возвращает `{passed, burstiness_cv, mean_sent_len, short_pct, long_pct, violations}`.
- **`build_corrective_directive(violations)`** — инструкция усиления
  («УСИЛЬ ЖИВОСТЬ… увеличь разброс длины предложений…»).

## 6. Авто-детект дисциплины

В `humanize` (перед сборкой промпта):

```python
if discipline is None and style in humantext_rules.ACADEMIC_STYLES:
    discipline = humantext_rules.detect_discipline(text)
```

Порядок приоритета: **явный параметр API** → **авто-детект** → `None`
(только universal-правила). Авто-детект работает только для академической семьи
стилей; для marketing/SEO/youth и т.п. правила не применяются в принципе
(`select_rules` возвращает `[]`).

## 7. Логика ретрая (`humanize` в `lib/yandexgpt.py`)

```python
system = build_system_prompt(style, extra, discipline)
result, tokens = _call(system, text)
if style in humantext_rules.ACADEMIC_STYLES:
    check = validate(result, discipline)
    if not check.passed:
        result2, tokens2 = _call(system + "\n\n" + build_corrective_directive(check.violations), text)
        if validate(result2, discipline).passed:      # принимаем ретрай ТОЛЬКО если прошёл
            result, tokens = result2, tokens + tokens2
result = _post_process(result, noise)
```

Ограничения: **не более 1 попытки**, только при нарушении, только академическая
семья стилей (контроль латентности/расхода токенов).

## 8. API-контракт

- `POST /api/humanize`: необязательное поле **`discipline`** ∈ `DISCIPLINES`
  (регистр/`#` нормализуются; невалидное → **400 «Неизвестная дисциплина»**).
- Поле не передано → авто-детект (для академических стилей) → иначе universal.
- MCP-инструмент `homotext_humanize` принимает опциональный `discipline`.

## 9. Деплой

`deploy/deploy_backend_full.py`: `lib/humantext_rules.json` добавлен в список
файлов; `py_compile` выполняется только для `.py`. На сервере:
`/opt/homotext/lib/humantext_rules.json` (12 696 Б, 11 правил, 6 профилей).

## 10. Тесты и проверка

- `pytest -q` — **113 passed** (17 в `test_humantext_rules.py`: детект по 6
  дисциплинам + None, селект universal/law/не-академический стиль, валидатор
  ровный/рваный/повтор клише, авто-детект в конвейере `humanize`).
- Live (после деплоя): `discipline="law"` → 200; без `discipline` (авто-детект) →
  200; `discipline="astrology"` → 400.

## 11. Ограничения

1. **Влияние на дефолт:** стиль по умолчанию `student` входит в академическую
   семью ⇒ по умолчанию применяются 7 universal-правил + целевой ритм. Это
   осознанное изменение.
2. **Только академическая семья** (`academic/student/school`) — marketing/SEO/
   youth/business/infostyle не затрагиваются.
3. **Валидатор «мягкий» для коротких текстов:** клише флагуется при повторе ≥2
   раз, а не по per-1000 caps (caps откалиброваны на длинные работы).
4. **RU-правила:** директивы на русском работают как инструкции при любом языке
   ввода/вывода (язык задаёт `_COMMON_RULES`); перевод правил — отдельный шаг.
5. **Ложный авто-детект** маловероятен (порог ≥2 попадания + доминирование), но
   текст смешанной тематики может уйти в `None` → universal-only (безопасно).

## 12. Дальше (опционально)

- A/B-замер: один реферат с `discipline` и без → сравнить `burstiness_cv` и
  оценку `homotext_detect` до/после.
- UI-селектор дисциплины в студии (ручной override авто-детекта).
- Перевод `prompt_injection` для en/es/pt.
