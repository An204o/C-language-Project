import json

from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from reflex.loop.orchestrator import Orchestrator
from reflex.memory.store import LessonStore
from reflex.providers.errors import ProviderError
from reflex.providers.factory import make_provider

app = FastAPI(title="Reflex")
memory = LessonStore("reflex.db")
provider = make_provider()


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "provider": provider.name}


@app.post("/chat")
async def chat(req: ChatRequest) -> StreamingResponse:
    orch = Orchestrator(provider, memory)

    async def events():
        try:
            async for event in orch.stream(req.message):
                yield f"data: {json.dumps(event)}\n\n"
        except ProviderError as exc:  # surface backend failures to the client stream
            yield f"data: {json.dumps({'type': 'error', 'message': str(exc)})}\n\n"

    return StreamingResponse(events(), media_type="text/event-stream")


@app.get("/memory/lessons")
def lessons() -> list[dict]:
    return [{"id": x.id, "text": x.text} for x in memory.all()]


@app.delete("/memory/lessons/{lesson_id}")
def delete_lesson(lesson_id: int) -> dict[str, bool]:
    memory.delete(lesson_id)
    return {"deleted": True}
