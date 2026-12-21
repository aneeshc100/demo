"use client";
// PROTOTYPE — Variant A: "Paper notebook". One centred page, ruled lines, calm and personal.
// Priority lives in the left margin as ink marks; Due Date in the right margin; Completed Tasks are struck through in place.
import { QuickAdd } from "@/components/quick-add";
import { dueLabel, isOverdue, type VariantProps } from "./proto-data";
import { useLocalCompletion } from "./use-local-completion";

export const name = "Paper notebook";

const marks = { high: "!!!", medium: "!!", low: "!" } as const;

export function VariantA(props: VariantProps) {
  const { tasks, toggle } = useLocalCompletion(props.tasks);
  const { today } = props;
  const active = tasks.filter((t) => !t.completed).length;

  return (
    <div className="min-h-full flex-1 bg-[#f6f1e7] py-12 font-serif text-[#2b2620]">
      <div
        className="relative mx-auto w-full max-w-2xl rounded-sm bg-[#fffdf7] px-16 pt-14 pb-24 shadow-[0_1px_0_#e5dccb,0_12px_40px_-12px_rgba(60,40,10,0.25)]"
        style={{
          backgroundImage:
            "linear-gradient(to right, transparent 3.25rem, #e8a5a0 3.25rem, #e8a5a0 3.35rem, transparent 3.35rem), repeating-linear-gradient(to bottom, transparent 0, transparent 2.45rem, #dfe6ee 2.45rem, #dfe6ee 2.5rem)",
          backgroundPositionY: "0, 0.4rem",
        }}
      >
        <header className="mb-6 flex items-baseline justify-between">
          <h1 className="text-4xl italic">Things to do</h1>
          <span className="text-sm text-[#8a7f70]">
            {new Date(`${today}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
            {" · "}
            {active} left
          </span>
        </header>

        <ul aria-label="Task List">
          {tasks.map((t) => {
            const overdue = isOverdue(t, today);
            return (
              <li key={t.id} className="group relative flex h-10 items-center gap-3">
                <span
                  className="absolute -left-12 w-8 text-right font-sans text-sm font-bold text-[#c0392b]"
                  aria-label={`Priority: ${t.priority}`}
                >
                  {marks[t.priority]}
                </span>
                <button
                  onClick={() => toggle(t.id)}
                  aria-label={t.completed ? "Make Active" : "Complete"}
                  className="flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#2b2620]/60 text-xs"
                >
                  {t.completed ? "✓" : ""}
                </button>
                <span
                  className={`flex-1 truncate text-lg ${t.completed ? "text-[#a89d8d] line-through decoration-[#2b2620]/50" : ""}`}
                >
                  {t.title}
                  {t.notes && <span className="ml-2 text-sm text-[#8a7f70] italic">— {t.notes}</span>}
                </span>
                {t.tags.map((tag) => (
                  <span key={tag} className="text-sm text-[#5a7a99] italic">
                    #{tag.toLowerCase()}
                  </span>
                ))}
                <span className={`w-24 text-right text-sm italic ${overdue ? "text-[#c0392b]" : "text-[#8a7f70]"}`}>
                  {dueLabel(t.dueDate, today)}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="mt-2 [&_input]:h-10 [&_input]:rounded-none [&_input]:border-0 [&_input]:border-b [&_input]:border-dashed [&_input]:border-[#b8ad9c] [&_input]:bg-transparent [&_input]:px-8 [&_input]:font-serif [&_input]:text-lg [&_input]:italic [&_input]:shadow-none [&_input]:focus-visible:ring-0">
          <QuickAdd />
        </div>
      </div>
    </div>
  );
}
