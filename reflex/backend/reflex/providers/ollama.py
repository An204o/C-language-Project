"""Ollama adapter (local, private). Docs: POST /api/generate with stream=false."""
from __future__ import annotations

import httpx

from reflex.providers.errors import ProviderError


class OllamaProvider:
    name = "ollama"

    def __init__(
        self,
        model: str = "llama3.2",
        host: str = "http://localhost:11434",
        timeout: float = 120.0,
        transport: httpx.AsyncBaseTransport | None = None,
    ) -> None:
        self.model = model
        self._client = httpx.AsyncClient(base_url=host, timeout=timeout, transport=transport)

    async def generate(self, prompt: str, *, system: str | None = None) -> str:
        payload: dict[str, object] = {"model": self.model, "prompt": prompt, "stream": False}
        if system:
            payload["system"] = system
        try:
            resp = await self._client.post("/api/generate", json=payload)
            resp.raise_for_status()
            return str(resp.json()["response"])
        except httpx.HTTPError as exc:
            raise ProviderError(f"ollama request failed: {exc}") from exc
        except (KeyError, ValueError) as exc:
            raise ProviderError("ollama returned an unexpected response shape") from exc

    async def aclose(self) -> None:
        await self._client.aclose()
