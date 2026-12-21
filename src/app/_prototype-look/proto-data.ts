// PROTOTYPE — look & feel of the Task List. Throwaway; see look-prototype.tsx.
import type { CalendarDay, Priority, Task } from "@/task-list/task-list";

/** A Task as the variants see it. Tags are not in the schema yet, so only sample Tasks carry them. */
export type ProtoTask = Pick<Task, "id" | "title" | "notes" | "dueDate" | "priority" | "completed"> & {
  tags: string[];
  sample: boolean;
};

export const priorityLabel: Record<Priority, string> = { low: "Low", medium: "Medium", high: "High" };

export function addDays(day: CalendarDay, n: number): CalendarDay {
  const d = new Date(`${day}T00:00:00`);
  d.setDate(d.getDate() + n);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function daysBetween(from: CalendarDay, to: CalendarDay): number {
  return Math.round((+new Date(`${to}T00:00:00`) - +new Date(`${from}T00:00:00`)) / 86_400_000);
}

export function isOverdue(t: ProtoTask, today: CalendarDay) {
  return !t.completed && t.dueDate !== null && t.dueDate < today;
}

export function dueLabel(day: CalendarDay | null, today: CalendarDay): string | null {
  if (!day) return null;
  const n = daysBetween(today, day);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  if (n < 0) return `${-n} days ago`;
  if (n < 7) return new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long" });
  return new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** In-memory sample Tasks so every variant has realistic density. Never written to the database. */
export function sampleTasks(today: CalendarDay): ProtoTask[] {
  const rows: Omit<ProtoTask, "id" | "sample">[] = [
    { title: "Renew passport", notes: "Photos are in the desk drawer.", dueDate: addDays(today, -3), priority: "high", completed: false, tags: ["Admin"] },
    { title: "Pay electricity bill", notes: null, dueDate: addDays(today, -1), priority: "medium", completed: false, tags: ["Home", "Money"] },
    { title: "Call Mum", notes: null, dueDate: today, priority: "high", completed: false, tags: ["Family"] },
    { title: "Book dentist appointment", notes: null, dueDate: today, priority: "low", completed: false, tags: ["Health"] },
    { title: "Draft talk outline for meetup", notes: "Aim for 20 minutes, 3 demos.", dueDate: addDays(today, 1), priority: "medium", completed: false, tags: ["Work"] },
    { title: "Pick up dry cleaning", notes: null, dueDate: addDays(today, 3), priority: "low", completed: false, tags: ["Errands"] },
    { title: "Plan weekend hike", notes: null, dueDate: addDays(today, 5), priority: "low", completed: false, tags: ["Fun"] },
    { title: "Submit expense report", notes: null, dueDate: addDays(today, 12), priority: "medium", completed: false, tags: ["Work", "Money"] },
    { title: "Read 'Thinking in Systems'", notes: null, dueDate: null, priority: "low", completed: false, tags: [] },
    { title: "Fix squeaky door hinge", notes: null, dueDate: null, priority: "medium", completed: false, tags: ["Home"] },
    { title: "Water the plants", notes: null, dueDate: addDays(today, -2), priority: "medium", completed: true, tags: ["Home"] },
    { title: "Send birthday card to Sam", notes: null, dueDate: addDays(today, -5), priority: "high", completed: true, tags: ["Family"] },
  ];
  return rows.map((r, i) => ({ ...r, id: -(i + 1), sample: true }));
}

export type VariantProps = { tasks: ProtoTask[]; today: CalendarDay };
