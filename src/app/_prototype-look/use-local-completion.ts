"use client";
// PROTOTYPE — lets checkboxes feel real without touching the database.
import { useState } from "react";
import type { ProtoTask } from "./proto-data";

export function useLocalCompletion(initial: ProtoTask[]) {
  const [overrides, setOverrides] = useState<Record<number, boolean>>({});
  const tasks = initial.map((t) => (t.id in overrides ? { ...t, completed: overrides[t.id] } : t));
  const toggle = (id: number) =>
    setOverrides((o) => ({ ...o, [id]: !(id in o ? o[id] : initial.find((t) => t.id === id)?.completed) }));
  return { tasks, toggle };
}
