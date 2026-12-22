import type { RunEvent } from "./types";

/** Incremental parser for `data: <json>\n\n` frames; tolerates arbitrary chunk boundaries. */
export class SSEParser {
  private buffer = "";

  push(chunk: string): RunEvent[] {
    this.buffer += chunk.replace(/\r\n/g, "\n");
    const frames = this.buffer.split("\n\n");
    this.buffer = frames.pop() ?? "";
    const events: RunEvent[] = [];
    for (const frame of frames) {
      const data = frame
        .split("\n")
        .filter((l) => l.startsWith("data:"))
        .map((l) => l.slice(5).trimStart())
        .join("\n");
      if (!data) continue;
      try {
        events.push(JSON.parse(data) as RunEvent);
      } catch {
        events.push({ type: "error", message: "Received a malformed event from the server." });
      }
    }
    return events;
  }
}
