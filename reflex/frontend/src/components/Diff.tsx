/** Side-by-side first draft vs final answer. */
export default function Diff({ before, after }: { before: string; after: string }) {
  const col = "rounded-lg border p-3 text-sm whitespace-pre-wrap dark:border-slate-800";
  return (
    <section aria-label="Draft versus final" className="grid gap-3 sm:grid-cols-2">
      <div className={col}><h3 className="mb-1 font-semibold">First draft</h3>{before}</div>
      <div className={`${col} border-emerald-400`}><h3 className="mb-1 font-semibold">Final answer</h3>{after}</div>
    </section>
  );
}
