import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import { getTaskList } from "@/db/app-task-list";
import { localToday } from "@/lib/today";
import type { Priority } from "@/task-list/task-list";

const priorityLabel: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export async function TaskListView() {
  // better-sqlite3 is synchronous: wait for a real request before reading.
  await connection();
  const { tasks } = getTaskList().list({ state: "all" }, localToday());

  if (tasks.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No Tasks yet. Add one above to get started.
      </p>
    );
  }

  return (
    <ul aria-label="Task List" className="divide-y rounded-md border">
      {tasks.map((task) => (
        <li key={task.id} className="flex items-center justify-between gap-3 px-3 py-2">
          <span className="break-words">{task.title}</span>
          <Badge variant="secondary" aria-label={`Priority: ${priorityLabel[task.priority]}`}>
            {priorityLabel[task.priority]}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
