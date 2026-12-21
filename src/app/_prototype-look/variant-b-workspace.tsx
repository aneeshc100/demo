"use client";
// PROTOTYPE — Variant B: "Workspace". App-like: dark sidebar of views and Tags with counts, dense sortable-looking table.
// Primary affordance is filtering/scanning many Tasks; Quick Add sits in a top command bar.
import { useState } from "react";
import { QuickAdd } from "@/components/quick-add";
import { dueLabel, isOverdue, priorityLabel, type ProtoTask, type VariantProps } from "./proto-data";
import { useLocalCompletion } from "./use-local-completion";

export const name = "Workspace";

type View = "all" | "today" | "overdue" | "upcoming" | "completed" | `tag:${string}`;

export function VariantB(props: VariantProps) {
  const { tasks, toggle } = useLocalCompletion(props.tasks);
  const { today } = props;
  const [view, setView] = useState<View>("all");

  const filters: Record<string, (t: ProtoTask) => boolean> = {
    all: (t) => !t.completed,
    today: (t) => !t.completed && t.dueDate === today,
    overdue: (t) => isOverdue(t, today),
    upcoming: (t) => !t.completed && t.dueDate !== null && t.dueDate > today,
    completed: (t) => t.completed,
  };
  const match = (v: View) =>
    v.startsWith("tag:") ? (t: ProtoTask) => t.tags.some((g) => g.toLowerCase() === v.slice(4)) : filters[v];
  const shown = tasks.filter(match(view));
  const tags = [...new Set(tasks.flatMap((t) => t.tags.map((g) => g.toLowerCase())))].sort();

  const navItem = (v: View, label: string, icon: string) => (
    <button key={v}
      onClick={() => setView(v)}
      className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm ${
        view === v ? "bg-white/10 text-white" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
      }`}
    >
      <span className="w-4 text-center">{icon}</span>
      <span className="flex-1">{label}</span>
      <span className="font-mono text-xs text-zinc-500">{tasks.filter(match(v)).length}</span>
    </button>
  );

  return (
    <div className="flex min-h-screen flex-1 bg-zinc-50">
      <aside className="flex w-60 shrink-0 flex-col gap-6 bg-zinc-900 p-3 pt-5">
        <div className="px-2.5 text-sm font-semibold tracking-wide text-white">◆ To-Do</div>
        <nav className="flex flex-col gap-0.5">
          {navItem("all", "Active", "○")}
          {navItem("today", "Today", "☀")}
          {navItem("overdue", "Overdue", "⚠")}
          {navItem("upcoming", "Upcoming", "→")}
          {navItem("completed", "Completed", "✓")}
        </nav>
        <div>
          <div className="mb-1 px-2.5 text-[11px] font-medium tracking-wider text-zinc-500 uppercase">Tags</div>
          <nav className="flex flex-col gap-0.5">
            {tags.map((g) => navItem(`tag:${g}`, g, "#"))}
          </nav>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-4 border-b bg-white px-6 py-3">
          <h1 className="text-base font-semibold whitespace-nowrap">Task List</h1>
          <div className="flex-1 [&_input]:h-8 [&_input]:bg-zinc-50">
            <QuickAdd />
          </div>
          <kbd className="rounded border bg-zinc-50 px-1.5 font-mono text-[11px] text-zinc-500">⏎ to add</kbd>
        </div>

        <table aria-label="Task List" className="w-full text-sm">
          <thead className="border-b bg-white text-left text-[11px] tracking-wider text-zinc-500 uppercase">
            <tr>
              <th className="w-10 py-2 pl-6"></th>
              <th className="py-2 font-medium">Title</th>
              <th className="w-24 py-2 font-medium">Priority</th>
              <th className="w-32 py-2 font-medium">Due</th>
              <th className="w-48 py-2 pr-6 font-medium">Tags</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((t) => (
              <tr key={t.id} className="border-b border-zinc-100 bg-white hover:bg-blue-50/40">
                <td className="py-2 pl-6">
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() => toggle(t.id)}
                    className="size-4 accent-zinc-900"
                    aria-label={`Complete ${t.title}`}
                  />
                </td>
                <td className={`py-2 ${t.completed ? "text-zinc-400 line-through" : "text-zinc-900"}`}>
                  {t.title}
                  {t.notes && <span className="ml-2 text-zinc-400">¶</span>}
                </td>
                <td className="py-2">
                  <span className="inline-flex items-center gap-1.5 text-zinc-600">
                    <span
                      className={`size-2 rounded-full ${
                        t.priority === "high" ? "bg-red-500" : t.priority === "medium" ? "bg-amber-400" : "bg-zinc-300"
                      }`}
                    />
                    {priorityLabel[t.priority]}
                  </span>
                </td>
                <td className={`py-2 font-mono text-xs ${isOverdue(t, today) ? "font-semibold text-red-600" : "text-zinc-500"}`}>
                  {dueLabel(t.dueDate, today) ?? "—"}
                </td>
                <td className="py-2 pr-6">
                  <div className="flex gap-1">
                    {t.tags.map((g) => (
                      <span key={g} className="rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] text-zinc-600">
                        {g}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="p-10 text-center text-sm text-zinc-400">Nothing here.</p>}
        <div className="px-6 py-2 font-mono text-[11px] text-zinc-400">{shown.length} Tasks</div>
      </main>
    </div>
  );
}
