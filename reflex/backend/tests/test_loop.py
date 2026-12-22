
from reflex.loop.orchestrator import Orchestrator, parse_score
from reflex.memory.store import LessonStore
from reflex.providers.mock import MockProvider


def test_parse_score_handles_malformed_output():
    assert parse_score('{"score": 0.7}') == 0.7
    assert parse_score("I'd say 0.5 overall") == 0.5
    assert parse_score("no idea") == 0.0
    assert parse_score('{"score": 7}') == 1.0  # clamped


async def test_loop_improves_and_stores_lesson():
    mem = LessonStore()
    result = await Orchestrator(MockProvider(), mem).run("explain recursion")
    final = result["final"]
    assert final["score"] > 0.4
    assert final["answer"] != "Answer v0"
    assert len(mem.all()) == 1


async def test_plateau_stops_early_and_never_regresses():
    result = await Orchestrator(MockProvider(max_quality=1), LessonStore(), max_rounds=5).run("q")
    assert result["final"]["stopped_reason"] == "plateau"
    assert result["final"]["answer"] == "Answer v1"


async def test_lessons_are_reused_for_related_questions():
    mem = LessonStore()
    orch = Orchestrator(MockProvider(), mem)
    await orch.run("explain recursion")
    second = await orch.run("explain recursion with trees")
    assert second["events"][0]["lessons"], "expected a retrieved lesson"


async def test_unrelated_question_gets_no_lessons():
    mem = LessonStore()
    orch = Orchestrator(MockProvider(), mem)
    await orch.run("explain recursion")
    other = await orch.run("zzz")
    assert other["events"][0]["lessons"] == []
