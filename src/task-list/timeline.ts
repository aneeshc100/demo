import type { CalendarDay, Task } from "./task-list";

/** Where a Task sits on the Task List's timeline, in display order. */
export const timelineGroupKeys = [
  "overdue",
  "today",
  "tomorrow",
  "thisWeek",
  "later",
  "noDueDate",
  "completed",
] as const;

export type TimelineGroupKey = (typeof timelineGroupKeys)[number];

export type TimelineGroup = { key: TimelineGroupKey; tasks: Task[] };

/** How many days after today "this week" reaches (inclusive). */
const WEEK_DAYS = 7;

/**
 * Splits the Task List into timeline groups by Due Date, relative to today.
 * Completed Tasks always go last; only groups with Tasks are returned,
 * and each keeps the order the Tasks were given in.
 */
export function groupForTimeline(tasks: Task[], today: CalendarDay): TimelineGroup[] {
  const tomorrow = addDays(today, 1);
  const weekEnd = addDays(today, WEEK_DAYS);

  function groupOf(task: Task): TimelineGroupKey {
    if (task.completed) return "completed";
    const due = task.dueDate;
    if (due === null) return "noDueDate";
    if (due < today) return "overdue";
    if (due === today) return "today";
    if (due === tomorrow) return "tomorrow";
    if (due <= weekEnd) return "thisWeek";
    return "later";
  }

  const byKey = new Map<TimelineGroupKey, Task[]>();
  for (const task of tasks) {
    const key = groupOf(task);
    byKey.set(key, [...(byKey.get(key) ?? []), task]);
  }
  return timelineGroupKeys.filter((key) => byKey.has(key)).map((key) => ({ key, tasks: byKey.get(key)! }));
}

/** Calendar arithmetic in UTC, so daylight-saving changes never shift a day. */
function addDays(day: CalendarDay, days: number): CalendarDay {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
