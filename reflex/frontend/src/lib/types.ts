/** Mirrors events emitted by reflex/backend/reflex/loop/orchestrator.py and api/main.py. */
export type RunEvent =
  | { type: "start"; run_id: string; lessons: string[] }
  | { type: "round"; round: number; answer: string; score: number; critique?: string }
  | { type: "lesson"; text: string }
  | { type: "final"; answer: string; score: number; stopped_reason: string }
  | { type: "error"; message: string };

export interface Lesson {
  id: number;
  text: string;
}
