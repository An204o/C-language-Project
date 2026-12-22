import json

from fastapi.testclient import TestClient

from reflex.api import main


def test_chat_streams_events_and_health():
    c = TestClient(main.app)
    assert c.get("/health").json()["status"] == "ok"
    r = c.post("/chat", json={"message": "explain recursion"})
    events = [json.loads(line[6:]) for line in r.text.splitlines() if line.startswith("data: ")]
    assert events[0]["type"] == "start" and events[-1]["type"] == "final"


def test_chat_rejects_empty_message():
    assert TestClient(main.app).post("/chat", json={"message": ""}).status_code == 422


def test_provider_failure_is_streamed_as_error_event(monkeypatch):
    from reflex.providers.errors import ProviderError

    class Down:
        name = "down"

        async def generate(self, prompt, *, system=None):
            raise ProviderError("backend down")

    monkeypatch.setattr(main, "provider", Down())
    r = TestClient(main.app).post("/chat", json={"message": "hi"})
    assert '"type": "error"' in r.text and "backend down" in r.text
