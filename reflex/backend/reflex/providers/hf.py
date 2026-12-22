"""Hugging Face Inference Providers adapter (OpenAI-compatible chat completions)."""
from __future__ import annotations

import httpx

from reflex.providers.errors import ProviderError


class HFProvider:
    name = "hf"

    def __init__(
        self,
        token: str,
        model: str = "Qwen/Qwen2.5-7B-Instruct",
        base_url: str = "https://router.huggingface.co/v1",
        timeout: float = 60.0,
        transport: httpx.AsyncBaseTransport | None = None,
    ) -> None:
        if not token:
            raise ProviderError("HF_TOKEN is required for the hf provider")
        self.model = model
        self._client = httpx.AsyncClient(
            base_url=base_url,
            timeout=timeout,
            headers={"Authorization": f"Bearer {token}"},
            transport=transport,
        )

    async def generate(self, prompt: str, *, system: str | None = None) -> str:
        messages = ([{"role": "system", "content": system}] if system else []) + [
            {"role": "user", "content": prompt}
        ]
        try:
            resp = await self._client.post(
                "/chat/completions", json={"model": self.model, "messages": messages}
            )
            resp.raise_for_status()
            return str(resp.json()["choices"][0]["message"]["content"])
        except httpx.HTTPError as exc:
            raise ProviderError(f"hf request failed: {exc}") from exc
        except (KeyError, IndexError, ValueError) as exc:
            raise ProviderError("hf returned an unexpected response shape") from exc

    async def aclose(self) -> None:
        await self._client.aclose()
