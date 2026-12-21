import { connection } from "next/server";
import { cn } from "cn";
import { getTaskList } from "@/db/app-task-list";
import { localToday } from "@/lib/today";
import type { CalendarDay, Priority, Task } from "@/task-list/task-list";
import { groupForTimeline, type TimelineGroupKey } from "@/task-list/timeline";

const priorityLabel: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const groupLabel: Record<TimelineGroupKey, string> = {
  overdue: "Overdue",
  today: "Today",
  tomorrow: "Tomorrow",
  thisWeek: "This week",
  later: "Later",
  noDueDate: "No Due Date",
  completed: "Completed",
};

const groupDot: Record<TimelineGroupKey, string> = {
  overdue: "bg-orange-500",
  today: "bg-emerald-500",
  tomorrow: "bg-sky-500",
  thisWeek: "bg-sky-300",
  later: "bg-muted-foreground/40",
  noDueDate: "bg-muted-foreground/25",
  completed: "bg-muted-foreground/25",
};

const priorityStripe: Record<Priority, string> = {
  high: "border-l-orange-500",
  medium: "border-l-sky-500",
  low: "border-l-border",
};

/** The Task List as a timeline: Tasks grouped by Due Date on a vertical axis. */
export async function TaskListView() {
  // better-sqlite3 is synchronous: wait for a real request before reading.
  await connection();
  const today = localToday();
  const { tasks } = getTaskList().list({ state: "all" }, today);
  const groups = groupForTimeline(tasks, today);

  if (groups.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No Tasks yet. Add one to get started.
      </p>
    );
  }

  return (
    <section aria-label="Task List" className="border-l-2 pl-8">
      {groups.map((group) => (
        <section key={group.key} aria-labelledby={`group-${group.key}`} className="relative mb-8 last:mb-0">
          <span
            aria-hidden
            className={cn(
              "absolute top-1 -left-[2.55rem] size-4 rounded-full ring-4 ring-muted",
              groupDot[group.key],
            )}
          />
          <h2 id={`group-${group.key}`} className="mb-3 text-sm font-semibold">
            {groupLabel[group.key]}{" "}
            <span className="font-normal text-muted-foreground">{group.tasks.length}</span>
          </h2>
          <ul className="flex flex-col gap-2">
            {group.tasks.map((task) => (
              <TaskCard key={task.id} task={task} today={today} showDueDate={showsDueDate(group.key)} />
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}

function TaskCard({ task, today, showDueDate }: { task: Task; today: CalendarDay; showDueDate: boolean }) {
  return (
    <li
      className={cn(
        "rounded-lg border border-l-4 bg-card px-4 py-3 shadow-xs",
        priorityStripe[task.priority],
        task.completed && "opacity-60",
      )}
    >
      <div className={cn("font-medium break-words", task.completed && "line-through")}>{task.title}</div>
      {task.notes && <div className="mt-0.5 text-sm break-words text-muted-foreground">{task.notes}</div>}
      <div className="mt-1.5 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
        <span>
          <span className="sr-only">Priority: </span>
          {priorityLabel[task.priority]}
        </span>
        {showDueDate && task.dueDate && (
          <span>
            <span className="sr-only">Due: </span>
            {dueDateLabel(task.dueDate, today)}
          </span>
        )}
      </div>
    </li>
  );
}

/** A group named after a single day already says when the Task is due. */
function showsDueDate(key: TimelineGroupKey) {
  return key !== "today" && key !== "tomorrow" && key !== "noDueDate";
}

function dueDateLabel(dueDate: CalendarDay, today: CalendarDay): string {
  const day = new Date(`${dueDate}T00:00:00Z`);
  const days = Math.round((day.getTime() - new Date(`${today}T00:00:00Z`).getTime()) / 86_400_000);
  if (days === -1) return "Yesterday";
  if (days < 0) return `${-days} days ago`;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 7) return day.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
  return day.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}
