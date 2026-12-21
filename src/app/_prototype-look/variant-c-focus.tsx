"use client";
// PROTOTYPE — Variant C: "Focus". The app picks ONE Task for you (Overdue first, then High Priority, then soonest Due Date)
// and shows it huge. Everything else is a short "up next" queue; the rest is hidden behind a disclosure.
import { useState } from "react";
import { QuickAdd } from "@/components/quick-add";
import { dueLabel, isOverdue, priorityLabel, type ProtoTask, type VariantProps } from "./proto-data";
import { useLocalCompletion } from "./use-local-completion";

export const name = "Focus";

const rank = { high: 0, medium: 1, low: 2 } as const;

export function VariantC(props: VariantProps) {
  const { tasks, toggle } = useLocalCompletion(props.tasks);
  const { today } = props;
  const [showAll, setShowAll] = useState(false);

  const score = (t: ProtoTask) => [isOverdue(t, today) ? 0 : 1, rank[t.priority], t.dueDate ?? "9999"] as const;
  const active = tasks
    .filter((t) => !t.completed)
    .sort((a, b) => {
      const [x, y] = [score(a), score(b)];
      return x[0] - y[0] || x[1] - y[1] || x[2].localeCompare(y[2]);
    });
  const [now, ...rest] = active;
  const next = rest.slice(0, 3);
  const later = rest.slice(3);
  const doneToday = tasks.filter((t) => t.completed).length;

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-gradient-to-b from-indigo-950 via-indigo-900 to-violet-900 text-white">
      <header className="flex items-center justify-between px-10 py-6 text-sm text-indigo-200">
        <span className="font-medium tracking-[0.2em] uppercase">Now</span>
        <span>
          {doneToday} Completed · {active.length} to go
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-14 px-10 pb-24">
        {now ? (
          <section aria-label="Current Task" className="flex flex-col items-start gap-6">
            <div className="flex gap-2 text-xs font-medium">
              {isOverdue(now, today) && <span className="rounded-full bg-rose-500/90 px-3 py-1">Overdue</span>}
              <span className="rounded-full bg-white/15 px-3 py-1">{priorityLabel[now.priority]} Priority</span>
              {now.dueDate && <span className="rounded-full bg-white/15 px-3 py-1">Due {dueLabel(now.dueDate, today)}</span>}
            </div>
            <h1 className="text-6xl leading-[1.05] font-semibold tracking-tight">{now.title}</h1>
            {now.notes && <p className="max-w-xl text-lg text-indigo-200">{now.notes}</p>}
            <button
              onClick={() => toggle(now.id)}
              className="mt-2 rounded-full bg-white px-8 py-4 text-lg font-semibold text-indigo-950 shadow-lg shadow-indigo-950/50 transition hover:scale-[1.02]"
            >
              ✓ Done — next
            </button>
          </section>
        ) : (
          <h1 className="text-5xl font-semibold">All clear. 🎉</h1>
        )}

        <section aria-label="Up next" className="flex flex-col gap-2">
          <h2 className="text-xs font-medium tracking-[0.2em] text-indigo-300 uppercase">Up next</h2>
          <ul aria-label="Task List" className="flex flex-col gap-2">
            {[...next, ...(showAll ? later : [])].map((t) => (
              <li key={t.id} className="flex items-center gap-4 rounded-xl bg-white/5 px-4 py-3 backdrop-blur hover:bg-white/10">
                <button
                  onClick={() => toggle(t.id)}
                  aria-label={`Complete ${t.title}`}
                  className="size-5 shrink-0 rounded-full border-2 border-indigo-300/60 hover:bg-indigo-300/30"
                />
                <span className="flex-1">{t.title}</span>
                <span className={`text-sm ${isOverdue(t, today) ? "text-rose-300" : "text-indigo-300"}`}>
                  {dueLabel(t.dueDate, today)}
                </span>
              </li>
            ))}
          </ul>
          {later.length > 0 && (
            <button onClick={() => setShowAll((s) => !s)} className="self-start text-sm text-indigo-300 hover:text-white">
              {showAll ? "Show less" : `+ ${later.length} more`}
            </button>
          )}
        </section>

        <div className="[&_input]:h-12 [&_input]:rounded-xl [&_input]:border-white/20 [&_input]:bg-white/5 [&_input]:px-4 [&_input]:text-base [&_input]:text-white [&_input]:placeholder:text-indigo-300">
          <QuickAdd />
        </div>
      </main>
    </div>
  );
}
