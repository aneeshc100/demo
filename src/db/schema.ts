import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const priorities = ["low", "medium", "high"] as const;

export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  notes: text("notes"),
  /** ISO calendar day (YYYY-MM-DD), no time zone. */
  dueDate: text("due_date"),
  priority: text("priority", { enum: priorities })
    .notNull()
    .default("medium"),
  completed: integer("completed", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});
