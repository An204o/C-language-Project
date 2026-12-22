"""Provider abstraction: the loop only depends on this interface."""
from __future__ import annotations

from typing import Protocol


class LLMProvider(Protocol):
    name: str

    async def generate(self, prompt: str, *, system: str | None = None) -> str:
        """Return a completion for ``prompt``."""
        ...
