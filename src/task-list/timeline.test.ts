import { describe, expect, it } from "vitest";
import type { Task } from "./task-list";
import { groupForTimeline } from "./timeline";

const today = "2026-06-15"; // a Monday

let nextId = 1;
function task(overrides: Partial<Task>): Task {
  const id = nextId++;
  return {
    id,
    title: `Task ${id}`,
    notes: null,
    dueDate: null,
    priority: "medium",
    completed: false,
    createdAt: new Date(0),
    ...overrides,
  };
}

function keysAndTitles(tasks: Task[]) {
  return groupForTimeline(tasks, today).map((g) => [g.key, g.tasks.map((t) => t.title)]);
}

describe("groupForTimeline", () => {
  it("returns no groups for an empty Task List", () => {
    expect(groupForTimeline([], today)).toEqual([]);
  });

  it("puts Active Tasks into groups by Due Date, in time order, skipping empty groups", () => {
    const tasks = [
      task({ title: "no date" }),
      task({ title: "later", dueDate: "2026-06-23" }),
      task({ title: "this week (last day)", dueDate: "2026-06-22" }),
      task({ title: "this week", dueDate: "2026-06-17" }),
      task({ title: "tomorrow", dueDate: "2026-06-16" }),
      task({ title: "today", dueDate: "2026-06-15" }),
      task({ title: "overdue", dueDate: "2026-06-14" }),
    ];

    expect(keysAndTitles(tasks)).toEqual([
      ["overdue", ["overdue"]],
      ["today", ["today"]],
      ["tomorrow", ["tomorrow"]],
      ["thisWeek", ["this week (last day)", "this week"]],
      ["later", ["later"]],
      ["noDueDate", ["no date"]],
    ]);
  });

  it("puts every Completed Task last, whatever its Due Date, so a Completed Task is never Overdue", () => {
    const tasks = [
      task({ title: "done long ago", dueDate: "2026-01-01", completed: true }),
      task({ title: "active" }),
      task({ title: "done, no date", completed: true }),
    ];

    expect(keysAndTitles(tasks)).toEqual([
      ["noDueDate", ["active"]],
      ["completed", ["done long ago", "done, no date"]],
    ]);
  });

  it("keeps the Task List's order inside a group", () => {
    const tasks = [task({ title: "b", dueDate: today }), task({ title: "a", dueDate: today })];
    expect(keysAndTitles(tasks)).toEqual([["today", ["b", "a"]]]);
  });

  it("counts days across a month end", () => {
    const tasks = [task({ title: "tomorrow", dueDate: "2026-07-01" }), task({ title: "week", dueDate: "2026-07-07" })];
    expect(groupForTimeline(tasks, "2026-06-30").map((g) => g.key)).toEqual(["tomorrow", "thisWeek"]);
  });
});
