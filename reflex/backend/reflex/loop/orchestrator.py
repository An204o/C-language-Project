"""Draft -> critique -> revise -> judge, bounded and plateau-aware."""
from __future__ import annotations

import json
import re
import uuid
from collections.abc import AsyncIterator
from dataclasses import dataclass, field
from typing import Any

from reflex.memory.store import LessonStore
from reflex.providers.base import LLMProvider


@dataclass
class RunTrace:
    run_id: str
    question: str
    lessons_used: list[str] = field(default_factory=list)
    scores: list[float] = field(default_factory=list)
    answers: list[str] = field(default_factory=list)
    final: str = ""
    stopped_reason: str = ""


def parse_score(raw: str) -> float:
    """Extract a 0..1 score from judge output; malformed output scores 0."""
    try:
        return max(0.0, min(1.0, float(json.loads(raw)["score"])))
    except (ValueError, KeyError, TypeError):
        m = re.search(r"\d*\.?\d+", raw)
        return max(0.0, min(1.0, float(m.group()))) if m else 0.0


class Orchestrator:
    def __init__(
        self,
        provider: LLMProvider,
        memory: LessonStore,
        *,
        max_rounds: int = 3,
        target: float = 0.9,
        min_gain: float = 0.05,
    ) -> None:
        self.provider, self.memory = provider, memory
        self.max_rounds, self.target, self.min_gain = max_rounds, target, min_gain

    async def _judge(self, question: str, answer: str) -> float:
        raw = await self.provider.generate(
            f"[ROLE:judge] Score 0-1 as JSON {{\"score\":..}}.\nQ: {question}\n{answer}"
        )
        return parse_score(raw)

    async def stream(self, question: str) -> AsyncIterator[dict[str, Any]]:
        trace = RunTrace(uuid.uuid4().hex, question)
        lessons = self.memory.relevant(question)
        trace.lessons_used = [lesson.text for lesson in lessons]
        guidance = "".join(f"\n- {t}" for t in trace.lessons_used)
        yield {"type": "start", "run_id": trace.run_id, "lessons": trace.lessons_used}

        answer = await self.provider.generate(
            f"[ROLE:draft] {question}" + (f"\nLessons:{guidance}" if guidance else "")
        )
        score = await self._judge(question, answer)
        trace.answers.append(answer)
        trace.scores.append(score)
        yield {"type": "round", "round": 0, "answer": answer, "score": score}
        trace.stopped_reason = "max_rounds"

        for i in range(1, self.max_rounds + 1):
            if score >= self.target:
                trace.stopped_reason = "target_reached"
                break
            critique = await self.provider.generate(
                f"[ROLE:critique] Critique this answer.\nQ: {question}\n{answer}"
            )
            revised = await self.provider.generate(
                f"[ROLE:revise] Fix the critique.\nCritique: {critique}\n{answer}"
            )
            new_score = await self._judge(question, revised)
            yield {"type": "round", "round": i, "critique": critique,
                   "answer": revised, "score": new_score}
            improved = new_score - score >= self.min_gain
            if new_score > score:  # never regress: keep the best answer so far
                answer, score = revised, new_score
            trace.answers.append(revised)
            trace.scores.append(new_score)
            if not improved:
                trace.stopped_reason = "plateau"
                break

        trace.final = answer
        if score > trace.scores[0]:
            lesson = await self.provider.generate(
                f"[ROLE:lesson] State one reusable rule learned.\nBefore: {trace.answers[0]}\n"
                f"After: {answer}"
            )
            self.memory.add(lesson, question)
            yield {"type": "lesson", "text": lesson.strip()}
        yield {"type": "final", "answer": answer, "score": score,
               "stopped_reason": trace.stopped_reason}

    async def run(self, question: str) -> dict[str, Any]:
        events = [e async for e in self.stream(question)]
        return {"events": events, "final": events[-1]}
