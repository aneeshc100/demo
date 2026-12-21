"use client";
// PROTOTYPE — Variant D: "Timeline". Tasks hang off a vertical time axis grouped by Due Date
// (Overdue / Today / Tomorrow / This week / Later / Someday). Priority is a coloured left stripe on each card.
import { QuickAdd } from "@/components/quick-add";
import { addDays, dueLabel, isOverdue, priorityLabel, type ProtoTask, type VariantProps } from "./proto-data";
import { useLocalCompletion } from "./use-local-completion";

export const name = "Timeline";

const stripe = { high: "border-l-orange-500", medium: "border-l-sky-500", low: "border-l-slate-300" } as const;

export function VariantD(props: VariantProps) {
  const { tasks, toggle } = useLocalCompletion(props.tasks);
  const { today } = props;
  const tomorrow = addDays(today, 1);
  const weekEnd = addDays(today, 7);

  const groups: { key: string; label: string; tone: string; test: (t: ProtoTask) => boolean }[] = [
    { key: "overdue", label: "Overdue", tone: "bg-orange-500", test: (t) => isOverdue(t, today) },
    { key: "today", label: "Today", tone: "bg-emerald-500", test: (t) => !t.completed && t.dueDate === today },
    { key: "tomorrow", label: "Tomorrow", tone: "bg-sky-500", test: (t) => !t.completed && t.dueDate === tomorrow },
    { key: "week", label: "This week", tone: "bg-sky-300", test: (t) => !t.completed && !!t.dueDate && t.dueDate > tomorrow && t.dueDate <= weekEnd },
    { key: "later", label: "Later", tone: "bg-slate-300", test: (t) => !t.completed && !!t.dueDate && t.dueDate > weekEnd },
    { key: "someday", label: "Someday", tone: "bg-slate-200", test: (t) => !t.completed && !t.dueDate },
    { key: "completed", label: "Completed", tone: "bg-slate-200", test: (t) => t.completed },
  ];

  return (
    <div className="flex-1 bg-slate-50">
      <div className="mx-auto grid w-full max-w-4xl grid-cols-[1fr_16rem] gap-10 px-8 py-10">
        <main>
          <h1 className="mb-8 text-3xl font-bold tracking-tight text-slate-900">Task List</h1>
          <ol aria-label="Task List" className="relative border-l-2 border-slate-200 pl-8">
            {groups.map((g) => {
              const items = tasks.filter(g.test);
              if (items.length === 0) return null;
              return (
                <li key={g.key} className="relative mb-8">
                  <span className={`absolute top-1 -left-[2.42rem] size-4 rounded-full ring-4 ring-slate-50 ${g.tone}`} />
                  <h2 className="mb-3 text-sm font-semibold text-slate-700">
                    {g.label} <span className="font-normal text-slate-400">{items.length}</span>
                  </h2>
                  <ul className="flex flex-col gap-2">
                    {items.map((t) => (
                      <li
                        key={t.id}
                        className={`flex items-start gap-3 rounded-lg border border-l-4 bg-white px-4 py-3 shadow-sm ${stripe[t.priority]} ${
                          t.completed ? "opacity-50" : ""
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={t.completed}
                          onChange={() => toggle(t.id)}
                          className="mt-1 size-4 accent-emerald-600"
                          aria-label={`Complete ${t.title}`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className={`font-medium text-slate-900 ${t.completed ? "line-through" : ""}`}>{t.title}</div>
                          {t.notes && <div className="mt-0.5 text-sm text-slate-500">{t.notes}</div>}
                          <div className="mt-1.5 flex flex-wrap gap-x-3 text-xs text-slate-400">
                            <span>{priorityLabel[t.priority]}</span>
                            {t.dueDate && g.key !== "today" && g.key !== "tomorrow" && <span>{dueLabel(t.dueDate, today)}</span>}
                            {t.tags.map((tag) => (
                              <span key={tag} className="text-slate-500">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ol>
        </main>

        <aside className="sticky top-10 flex h-fit flex-col gap-4">
          <div className="rounded-xl border bg-white p-4 shadow-sm">
            <h2 className="mb-2 text-sm font-semibold text-slate-700">New Task</h2>
            <QuickAdd />
            <p className="mt-2 text-xs text-slate-400">Lands in Someday until it has a Due Date.</p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center">
            <Stat n={tasks.filter((t) => isOverdue(t, today)).length} label="Overdue" tone="text-orange-600" />
            <Stat n={tasks.filter((t) => !t.completed && t.dueDate === today).length} label="Today" tone="text-emerald-600" />
            <Stat n={tasks.filter((t) => !t.completed).length} label="Active" tone="text-slate-800" />
            <Stat n={tasks.filter((t) => t.completed).length} label="Completed" tone="text-slate-400" />
          </div>
        </aside>
      </div>
    </div>
  );
}

function Stat({ n, label, tone }: { n: number; label: string; tone: string }) {
  return (
    <div className="rounded-lg border bg-white py-3">
      <div className={`text-2xl font-bold ${tone}`}>{n}</div>
      <div className="text-[11px] tracking-wide text-slate-400 uppercase">{label}</div>
    </div>
  );
}
