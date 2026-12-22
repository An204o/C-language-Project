"""Deterministic provider for tests/CI and offline demos.

Prompts carry a ``[ROLE:<name>]`` tag set by the orchestrator. Each revision
makes the mock answer "better" so the loop's convergence logic is testable.
"""
from __future__ import annotations

import re


class MockProvider:
    name = "mock"

    def __init__(self, max_quality: int = 3) -> None:
        self.max_quality = max_quality

    async def generate(self, prompt: str, *, system: str | None = None) -> str:
        role = re.match(r"\[ROLE:(\w+)\]", prompt)
        role_name = role.group(1) if role else "draft"
        if role_name == "draft":
            return "Answer v0"
        if role_name == "critique":
            return "Be more specific and add an example."
        if role_name == "revise":
            m = re.search(r"Answer v(\d+)", prompt)
            return f"Answer v{int(m.group(1)) + 1 if m else 1}"
        if role_name == "judge":
            m = re.search(r"Answer v(\d+)", prompt)
            quality = min(int(m.group(1)) if m else 0, self.max_quality)
            return f'{{"score": {0.4 + 0.2 * quality:.2f}, "reason": "v{quality}"}}'
        if role_name == "lesson":
            return "Add a concrete example and be specific."
        return ""
