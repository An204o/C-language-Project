"""Procedural memory: short lessons learned from past runs (SQLite).

Retrieval is token-overlap for now; swapping in embeddings only changes
``relevant``. Lessons are user-visible and deletable (privacy by design).
"""
from __future__ import annotations

import re
import sqlite3
import time
from dataclasses import dataclass


@dataclass(frozen=True)
class Lesson:
    id: int
    text: str
    created_at: float


def _tokens(text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9]+", text.lower()))


class LessonStore:
    def __init__(self, path: str = ":memory:") -> None:
        self._db = sqlite3.connect(path, check_same_thread=False)
        self._db.execute(
            "CREATE TABLE IF NOT EXISTS lessons ("
            "id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL UNIQUE, "
            "context TEXT NOT NULL, created_at REAL NOT NULL)"
        )

    def add(self, text: str, context: str) -> None:
        self._db.execute(
            "INSERT OR IGNORE INTO lessons (text, context, created_at) VALUES (?, ?, ?)",
            (text.strip(), context, time.time()),
        )
        self._db.commit()

    def all(self) -> list[Lesson]:
        rows = self._db.execute("SELECT id, text, created_at FROM lessons ORDER BY id")
        return [Lesson(*r) for r in rows]

    def delete(self, lesson_id: int) -> None:
        self._db.execute("DELETE FROM lessons WHERE id = ?", (lesson_id,))
        self._db.commit()

    def relevant(self, question: str, k: int = 3) -> list[Lesson]:
        q = _tokens(question)
        scored = []
        for row in self._db.execute("SELECT id, text, context, created_at FROM lessons"):
            overlap = len(q & _tokens(row[2] + " " + row[1]))
            if overlap:
                scored.append((overlap, Lesson(row[0], row[1], row[3])))
        scored.sort(key=lambda s: -s[0])
        return [lesson for _, lesson in scored[:k]]
