import { asc } from "drizzle-orm";
import type { Db } from "@/db/open-database";
import { priorities, tasks } from "@/db/schema";

export type Priority = (typeof priorities)[number];

/** A calendar day as YYYY-MM-DD, with no time of day. */
export type CalendarDay = string;

export type Task = typeof tasks.$inferSelect;

export type ListFilters = { state: "all" };

export type TitleError = { title: string };

export type CreateResult =
  | { ok: true; task: Task }
  | { ok: false; errors: TitleError };

export const MAX_TITLE_LENGTH = 200;

export type TaskList = ReturnType<typeof createTaskList>;

export function createTaskList(db: Db) {
  return {
    create(rawTitle: string): CreateResult {
      const title = rawTitle.trim();
      if (title === "") {
        return { ok: false, errors: { title: "Enter a title." } };
      }
      if ([...title].length > MAX_TITLE_LENGTH) {
        return {
          ok: false,
          errors: { title: `Keep the title to ${MAX_TITLE_LENGTH} characters or fewer.` },
        };
      }
      const task = db
        .insert(tasks)
        .values({ title, createdAt: new Date() })
        .returning()
        .get();
      return { ok: true, task };
    },

    list(_filters: ListFilters, _today: CalendarDay): { tasks: Task[] } {
      return { tasks: db.select().from(tasks).orderBy(asc(tasks.createdAt), asc(tasks.id)).all() };
    },
  };
}
