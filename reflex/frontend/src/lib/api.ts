import { SSEParser } from "./sse";
import type { Lesson, RunEvent } from "./types";

const BASE = "/api";

export async function* streamChat(message: string, signal?: AbortSignal): AsyncGenerator<RunEvent> {
  const res = await fetch(`${BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
    signal,
  });
  if (!res.ok || !res.body) {
    yield { type: "error", message: `Request failed (${res.status}).` };
    return;
  }
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  const parser = new SSEParser();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    yield* parser.push(value);
  }
}

export async function getHealth(): Promise<{ status: string; provider: string }> {
  const res = await fetch(`${BASE}/health`);
  if (!res.ok) throw new Error(`health ${res.status}`);
  return res.json();
}

export async function getLessons(): Promise<Lesson[]> {
  const res = await fetch(`${BASE}/memory/lessons`);
  if (!res.ok) throw new Error(`lessons ${res.status}`);
  return res.json();
}

export async function deleteLesson(id: number): Promise<void> {
  const res = await fetch(`${BASE}/memory/lessons/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`delete ${res.status}`);
}
