"""Детерминированные сигналы AI-текста: замены и скоринг."""

from lib import ai_signals as s


def test_rewrite_safe_replaces_known_markers():
    text = "В современном мире всё меняется. На сегодняшний день рынок вырос, а в настоящее время ставки низкие."
    out = s.rewrite_safe(text)
    assert "в современном мире" not in out.lower()
    assert "на сегодняшний день" not in out.lower()
    assert "в настоящее время" not in out.lower()


def test_count_terms_lowercase():
    text = "Таким образом, следует отметить, что В СВОЮ ОЧЕРЕДЬ это важно."
    n = s.count_terms(text, s.AI_CONNECTIVES)
    assert n >= 3


def test_deterministic_score_ai_like_is_high():
    text = (
        "Таким образом, следует отметить, что данный подход играет важную роль "
        "в современном мире. Кроме того, в свою очередь, важно отметить, что "
        "данный метод эффективен."
    )
    res = s.deterministic_ai_score(text)
    kinds = {sig["kind"] for sig in res["signals"]}
    assert "connectives" in kinds
    assert res["score"] > 60


def test_deterministic_score_human_like_is_lower():
    text = (
        "В своей работе я рассматриваю рынок акций. Вывод прост. "
        "А вот длинное предложение, которое содержит много слов, перечислений "
        "и пояснений, чтобы ритм текста был неровным и живым."
    )
    ai_like = (
        "Таким образом, следует отметить, что данный подход играет важную роль "
        "в современном мире. Кроме того, важно отметить, что данный метод эффективен."
    )
    assert s.deterministic_ai_score(text)["score"] < s.deterministic_ai_score(ai_like)["score"]


def test_deterministic_score_empty_is_zero():
    assert s.deterministic_ai_score("")["score"] == 0.0


def test_burstiness_cv_high_for_varied_text():
    varied = (
        "Коротко. А это значительно более длинное предложение, которое тянется "
        "и тянется, чтобы показать разброс длины. Ещё. И снова длинная конструкция."
    )
    uniform = "Это первое. Это второе. Это третье. Это четвёртое. Это пятое."
    assert s.burstiness_cv(varied) > s.burstiness_cv(uniform)
