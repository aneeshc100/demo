import type { CalendarDay } from "@/task-list/task-list";

/** Today's calendar day on this machine's local clock, as YYYY-MM-DD. */
export function localToday(now = new Date()): CalendarDay {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
