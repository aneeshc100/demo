import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { openDatabase } from "@/db/open-database";
import { createTaskList, type TaskList } from "./task-list";

const today = "2026-06-15";

let taskList: TaskList;

beforeEach(() => {
  taskList = createTaskList(openDatabase(":memory:"));
});

describe("create", () => {
  it("creates an Active, Medium-Priority Task with no notes or Due Date that list returns", () => {
    const result = taskList.create("Buy milk");
    expect(result.ok).toBe(true);

    const { tasks } = taskList.list({ state: "all" }, today);
    expect(tasks).toEqual([
      expect.objectContaining({
        title: "Buy milk",
        priority: "medium",
        completed: false,
        notes: null,
        dueDate: null,
      }),
    ]);
  });

  it("trims spaces from the start and end of the title", () => {
    taskList.create("   Call the bank  ");

    const { tasks } = taskList.list({ state: "all" }, today);
    expect(tasks.map((t) => t.title)).toEqual(["Call the bank"]);
  });

  it.each(["", "    "])("rejects a blank title (%j) with a title error and creates nothing", (title) => {
    const result = taskList.create(title);

    expect(result).toEqual({ ok: false, errors: { title: "Enter a title." } });
    expect(taskList.list({ state: "all" }, today).tasks).toEqual([]);
  });

  it("accepts a title of exactly 200 characters, counted after trimming", () => {
    const result = taskList.create(`  ${"a".repeat(200)}  `);

    expect(result.ok).toBe(true);
  });

  it("counts characters, not UTF-16 code units, toward the 200-character limit", () => {
    const result = taskList.create("🎉".repeat(200));

    expect(result.ok).toBe(true);
  });

  it("rejects a title over 200 characters with a title error and creates nothing", () => {
    const result = taskList.create("a".repeat(201));

    expect(result).toEqual({
      ok: false,
      errors: { title: "Keep the title to 200 characters or fewer." },
    });
    expect(taskList.list({ state: "all" }, today).tasks).toEqual([]);
  });
});

describe("list", () => {
  it("returns every created Task, oldest first", () => {
    taskList.create("First");
    taskList.create("Second");
    taskList.create("Third");

    const { tasks } = taskList.list({ state: "all" }, today);
    expect(tasks.map((t) => t.title)).toEqual(["First", "Second", "Third"]);
  });

  it("is empty when no Task has been created", () => {
    expect(taskList.list({ state: "all" }, today).tasks).toEqual([]);
  });

  it("still returns Tasks after the database file is closed and reopened", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "task-list-"));
    const file = path.join(dir, "todo.db");
    try {
      const first = openDatabase(file);
      createTaskList(first).create("Survives a restart");
      first.$client.close();

      const second = openDatabase(file);
      const { tasks } = createTaskList(second).list({ state: "all" }, today);
      second.$client.close();

      expect(tasks.map((t) => t.title)).toEqual(["Survives a restart"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
