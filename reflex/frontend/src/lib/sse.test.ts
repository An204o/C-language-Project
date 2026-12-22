import { SSEParser } from "./sse";

const frame = (o: object) => `data: ${JSON.stringify(o)}\n\n`;

describe("SSEParser", () => {
  it("parses complete frames", () => {
    const p = new SSEParser();
    const evs = p.push(frame({ type: "lesson", text: "a" }) + frame({ type: "error", message: "b" }));
    expect(evs.map((e) => e.type)).toEqual(["lesson", "error"]);
  });

  it("handles a frame split across chunks, even mid-delimiter", () => {
    const p = new SSEParser();
    const full = frame({ type: "lesson", text: "split" });
    expect(p.push(full.slice(0, 10))).toEqual([]);
    expect(p.push(full.slice(10, -1))).toEqual([]);
    expect(p.push(full.slice(-1))).toEqual([{ type: "lesson", text: "split" }]);
  });

  it("handles CRLF and reports malformed JSON as an error event", () => {
    const p = new SSEParser();
    expect(p.push('data: {"type":"lesson","text":"x"}\r\n\r\n')).toHaveLength(1);
    expect(p.push("data: {oops\n\n")[0].type).toBe("error");
  });
});
