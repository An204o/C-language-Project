import { motion } from "framer-motion";
import type { RunEvent } from "../lib/types";

type Round = Extract<RunEvent, { type: "round" }>;

export default function RoundTimeline({ rounds }: { rounds: Round[] }) {
  return (
    <ol className="space-y-3" aria-label="Thinking trace">
      {rounds.map((r) => (
        <motion.li
          key={r.round}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
        >
          <div className="flex justify-between text-sm font-medium">
            <span>{r.round === 0 ? "Draft" : `Revision ${r.round}`}</span>
            <span>Score {r.score.toFixed(2)}</span>
          </div>
          {r.critique && <p className="mt-1 text-sm text-amber-700 dark:text-amber-400">Critique: {r.critique}</p>}
          <p className="mt-1 whitespace-pre-wrap text-sm">{r.answer}</p>
        </motion.li>
      ))}
    </ol>
  );
}
