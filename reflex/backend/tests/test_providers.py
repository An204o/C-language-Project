import json

import httpx
import pytest

from reflex.providers.errors import ProviderError
from reflex.providers.factory import make_provider
from reflex.providers.hf import HFProvider
from reflex.providers.mock import MockProvider
from reflex.providers.ollama import OllamaProvider


async def test_ollama_request_and_response():
    seen = {}

    def handler(req: httpx.Request) -> httpx.Response:
        seen["path"], seen["body"] = req.url.path, json.loads(req.content)
        return httpx.Response(200, json={"response": "hi"})

    p = OllamaProvider(model="m", transport=httpx.MockTransport(handler))
    assert await p.generate("q", system="s") == "hi"
    assert seen["path"] == "/api/generate"
    assert seen["body"] == {"model": "m", "prompt": "q", "stream": False, "system": "s"}


async def test_ollama_errors_become_provider_errors():
    p = OllamaProvider(transport=httpx.MockTransport(lambda r: httpx.Response(500)))
    with pytest.raises(ProviderError):
        await p.generate("q")
    bad = OllamaProvider(transport=httpx.MockTransport(lambda r: httpx.Response(200, json={})))
    with pytest.raises(ProviderError):
        await bad.generate("q")


async def test_hf_sends_bearer_and_parses_choice():
    seen = {}

    def handler(req: httpx.Request) -> httpx.Response:
        seen["auth"], seen["body"] = req.headers["authorization"], json.loads(req.content)
        return httpx.Response(200, json={"choices": [{"message": {"content": "yo"}}]})

    p = HFProvider(token="t", transport=httpx.MockTransport(handler))
    assert await p.generate("q", system="s") == "yo"
    assert seen["auth"] == "Bearer t"
    assert seen["body"]["messages"][0] == {"role": "system", "content": "s"}


async def test_hf_bad_shape_and_missing_token():
    p = HFProvider(token="t", transport=httpx.MockTransport(
        lambda r: httpx.Response(200, json={"choices": []})))
    with pytest.raises(ProviderError):
        await p.generate("q")
    with pytest.raises(ProviderError):
        HFProvider(token="")


def test_factory():
    assert isinstance(make_provider({}), MockProvider)
    assert make_provider({"REFLEX_PROVIDER": "ollama"}).name == "ollama"
    assert make_provider({"REFLEX_PROVIDER": "hf", "HF_TOKEN": "x"}).name == "hf"
    with pytest.raises(ProviderError):
        make_provider({"REFLEX_PROVIDER": "nope"})
    with pytest.raises(ProviderError):
        make_provider({"REFLEX_PROVIDER": "hf"})
