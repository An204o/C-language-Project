import { useEffect, useState } from "react";
import { deleteLesson, getLessons } from "../lib/api";
import type { Lesson } from "../lib/types";

export default function Memory() {
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getLessons().then(setLessons).catch(() => setError("Could not load memory."));
  }, []);

  async function remove(id: number) {
    try {
      await deleteLesson(id);
      setLessons((ls) => ls?.filter((l) => l.id !== id) ?? null);
    } catch {
      setError("Could not delete that lesson.");
    }
  }

  function exportJson() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(lessons, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "reflex-lessons.json" });
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="space-y-3">
      <h1 className="text-2xl font-bold">What Reflex has learned</h1>
      <p className="text-sm text-slate-500">Everything it remembers is listed here. You can delete or export it.</p>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {lessons?.length === 0 && <p>No lessons yet. Ask a question in Chat that the loop improves on.</p>}
      <ul className="space-y-2">
        {lessons?.map((l) => (
          <li key={l.id} className="flex items-center justify-between gap-2 rounded border p-2 dark:border-slate-800">
            <span>{l.text}</span>
            <button onClick={() => remove(l.id)} aria-label={`Delete lesson: ${l.text}`} className="text-sm text-red-600">Delete</button>
          </li>
        ))}
      </ul>
      {lessons && lessons.length > 0 && <button onClick={exportJson} className="rounded border px-3 py-1 text-sm dark:border-slate-700">Export JSON</button>}
    </section>
  );
}
