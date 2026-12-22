import { useEffect, useRef, useState } from "react";
import Diff from "../components/Diff";
import RoundTimeline from "../components/RoundTimeline";
import ScoreSpark from "../components/ScoreSpark";
import { getHealth, streamChat } from "../lib/api";
import type { RunEvent } from "../lib/types";

type Round = Extract<RunEvent, { type: "round" }>;
type StreamFn = (message: string, signal?: AbortSignal) => AsyncGenerator<RunEvent>;

interface RunState {
  lessonsUsed: string[];
  rounds: Round[];
  learned?: string;
  final?: Extract<RunEvent, { type: "final" }>;
  error?: string;
}

export default function Chat({ stream = streamChat }: { stream?: StreamFn }) {
  const [message, setMessage] = useState("");
  const [run, setRun] = useState<RunState | null>(null);
  const [busy, setBusy] = useState(false);
  const [provider, setProvider] = useState<string>();
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    getHealth().then((h) => setProvider(h.provider)).catch(() => setProvider(undefined));
    return () => abort.current?.abort();
  }, []);

  async function send() {
    const text = message.trim();
    if (!text || busy) return;
    abort.current?.abort();
    const ctl = (abort.current = new AbortController());
    setBusy(true);
    setRun({ lessonsUsed: [], rounds: [] });
    try {
      for await (const ev of stream(text, ctl.signal)) {
        setRun((s) => {
          const cur = s ?? { lessonsUsed: [], rounds: [] };
          switch (ev.type) {
            case "start": return { ...cur, lessonsUsed: ev.lessons };
            case "round": return { ...cur, rounds: [...cur.rounds, ev] };
            case "lesson": return { ...cur, learned: ev.text };
            case "final": return { ...cur, final: ev };
            case "error": return { ...cur, error: ev.message };
          }
        });
      }
    } catch (e) {
      if (!ctl.signal.aborted) setRun((s) => ({ ...(s ?? { lessonsUsed: [], rounds: [] }), error: "Could not reach the server." }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">Model backend: {provider ?? "unavailable"}</p>
      <label htmlFor="msg" className="block font-medium">Ask something</label>
      <textarea
        id="msg"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") send(); }}
        maxLength={4000}
        rows={3}
        className="w-full rounded border p-2 dark:border-slate-700 dark:bg-slate-900"
      />
      <button onClick={send} disabled={busy || !message.trim()}
        className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
        {busy ? "Thinking…" : "Send (Ctrl+Enter)"}
      </button>

      {run?.error && <p role="alert" className="rounded border border-red-400 p-2 text-red-700 dark:text-red-400">{run.error}</p>}
      {run && run.lessonsUsed.length > 0 && (
        <p className="text-sm">Applied lessons: {run.lessonsUsed.map((l) => <span key={l} className="mr-1 rounded bg-indigo-100 px-2 py-0.5 dark:bg-indigo-900">{l}</span>)}</p>
      )}
      {run && run.rounds.length > 0 && (
        <>
          <ScoreSpark scores={run.rounds.map((r) => r.score)} />
          <RoundTimeline rounds={run.rounds} />
        </>
      )}
      {run?.final && (
        <div aria-live="polite" className="space-y-3">
          <p className="text-sm">Stopped: {run.final.stopped_reason.replace("_", " ")} · final score {run.final.score.toFixed(2)}</p>
          {run.rounds.length > 1 && <Diff before={run.rounds[0].answer} after={run.final.answer} />}
          {run.learned && <p className="text-sm">Lesson saved: <em>{run.learned}</em></p>}
        </div>
      )}
    </div>
  );
}
