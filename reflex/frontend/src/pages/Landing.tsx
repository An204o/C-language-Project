import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const steps = ["Draft", "Critique", "Revise", "Judge", "Learn"];
const groups = [
  ["Verify", "Every answer is critiqued and scored. You see each round and the draft-versus-final diff."],
  ["Remember", "Lessons from past runs are stored as plain text you can read, delete and export."],
  ["Control", "Runs on a local open model by default, so your prompts stay on your machine."],
];

export default function Landing() {
  return (
    <div className="space-y-10 py-6">
      <section>
        <h1 className="text-4xl font-bold tracking-tight">An assistant that shows its work and proves it improved.</h1>
        <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
          Reflex drafts an answer, critiques itself, revises, scores the result, and stores what it learned for next time.
        </p>
        <Link to="/chat" className="mt-5 inline-block rounded bg-indigo-600 px-5 py-2 text-white">Try the loop</Link>
      </section>

      <section aria-label="How the loop works">
        <ol className="flex flex-wrap items-center gap-2">
          {steps.map((s, i) => (
            <motion.li key={s} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }}
              className="rounded-full border border-indigo-400 px-4 py-1 text-sm">
              {i + 1}. {s}
            </motion.li>
          ))}
        </ol>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {groups.map(([t, d]) => (
          <div key={t} className="rounded-lg border p-4 dark:border-slate-800">
            <h2 className="font-semibold">{t}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{d}</p>
          </div>
        ))}
      </section>

      <p className="text-sm text-slate-500">
        Honest note: Reflex improves through prompts, memory and answer selection at inference time. It does not change model
        weights, and gains depend on the underlying model.
      </p>
    </div>
  );
}
