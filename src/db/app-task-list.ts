import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createTaskList, type TaskList } from "@/task-list/task-list";
import { openDatabase } from "./open-database";

/** Where the app keeps its SQLite file unless DATABASE_PATH says otherwise. */
const DEFAULT_DATABASE_PATH = path.join("data", "todo.db");

const globalForDb = globalThis as unknown as { taskList?: TaskList };

/**
 * The app's one Task List, backed by the SQLite file at DATABASE_PATH.
 * Opened (and migrated) on first use, then reused for the life of the process.
 */
export function getTaskList(): TaskList {
  if (!globalForDb.taskList) {
    // Local-only app (ADR-0001): no need to trace this path for deployment.
    const file = path.resolve(/*turbopackIgnore: true*/ process.env.DATABASE_PATH || DEFAULT_DATABASE_PATH);
    mkdirSync(path.dirname(file), { recursive: true });
    globalForDb.taskList = createTaskList(openDatabase(file));
  }
  return globalForDb.taskList;
}
