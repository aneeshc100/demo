import { connection } from "next/server";
import { cn } from "cn";
import { getTaskList } from "@/db/app-task-list";
import { localToday } from "@/lib/today";
import { groupForTimeline } from "@/task-list/timeline";

/** At-a-glance counts beside the Task List timeline. */
export async function TaskCounts() {
  await connection();
  const today = localToday();
  const { tasks } = getTaskList().list({ state: "all" }, today);
  const size = (key: string) => groupForTimeline(tasks, today).find((g) => g.key === key)?.tasks.length ?? 0;
  const completed = size("completed");

  return (
    <dl aria-label="Task counts" className="grid grid-cols-2 gap-2 text-center">
      <Count n={size("overdue")} label="Overdue" tone="text-orange-600 dark:text-orange-400" />
      <Count n={size("today")} label="Today" tone="text-emerald-600 dark:text-emerald-400" />
      <Count n={tasks.length - completed} label="Active" tone="text-foreground" />
      <Count n={completed} label="Completed" tone="text-muted-foreground" />
    </dl>
  );
}

function Count({ n, label, tone }: { n: number; label: string; tone: string }) {
  return (
    <div className="flex flex-col-reverse rounded-lg border bg-card py-3">
      <dt className="text-[11px] tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className={cn("text-2xl font-bold", tone)}>{n}</dd>
    </div>
  );
}
