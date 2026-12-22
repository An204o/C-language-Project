import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Chat from "./Chat";
import type { RunEvent } from "../lib/types";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: "ok", provider: "mock" }) }));
});

async function* fake(events: RunEvent[]) {
  for (const e of events) yield e;
}

it("renders rounds, diff and the saved lesson from a stream", async () => {
  const events: RunEvent[] = [
    { type: "start", run_id: "r", lessons: [] },
    { type: "round", round: 0, answer: "Answer v0", score: 0.4 },
    { type: "round", round: 1, answer: "Answer v1", score: 0.6, critique: "be specific" },
    { type: "lesson", text: "Add an example." },
    { type: "final", answer: "Answer v1", score: 0.6, stopped_reason: "plateau" },
  ];
  render(<Chat stream={() => fake(events)} />);
  await userEvent.type(screen.getByLabelText("Ask something"), "hello");
  await userEvent.click(screen.getByRole("button", { name: /send/i }));

  expect(await screen.findByText(/Critique: be specific/)).toBeInTheDocument();
  expect(screen.getByRole("region", { name: "Draft versus final" })).toBeInTheDocument();
  expect(screen.getByText(/Add an example\./)).toBeInTheDocument();
  expect(screen.getByRole("img", { name: /0\.40, 0\.60/ })).toBeInTheDocument();
});

it("shows an alert when the stream reports an error", async () => {
  render(<Chat stream={() => fake([{ type: "error", message: "backend down" }])} />);
  await userEvent.type(screen.getByLabelText("Ask something"), "hi");
  await userEvent.click(screen.getByRole("button", { name: /send/i }));
  expect(await screen.findByRole("alert")).toHaveTextContent("backend down");
});
