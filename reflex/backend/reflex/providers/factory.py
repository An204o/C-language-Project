"""Build a provider from environment variables (REFLEX_PROVIDER=mock|ollama|hf)."""
from __future__ import annotations

import os
from collections.abc import Mapping

from reflex.providers.base import LLMProvider
from reflex.providers.errors import ProviderError
from reflex.providers.hf import HFProvider
from reflex.providers.mock import MockProvider
from reflex.providers.ollama import OllamaProvider


def make_provider(env: Mapping[str, str] | None = None) -> LLMProvider:
    env = os.environ if env is None else env
    kind = env.get("REFLEX_PROVIDER", "mock").lower()
    if kind == "mock":
        return MockProvider()
    if kind == "ollama":
        return OllamaProvider(
            model=env.get("OLLAMA_MODEL", "llama3.2"),
            host=env.get("OLLAMA_HOST", "http://localhost:11434"),
        )
    if kind == "hf":
        return HFProvider(
            token=env.get("HF_TOKEN", ""),
            model=env.get("HF_MODEL", "Qwen/Qwen2.5-7B-Instruct"),
        )
    raise ProviderError(f"unknown REFLEX_PROVIDER: {kind!r}")
