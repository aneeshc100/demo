"use server";

import { revalidatePath } from "next/cache";
import { getTaskList } from "@/db/app-task-list";
import type { CreateResult } from "@/task-list/task-list";

export type CreateTaskResult = Exclude<CreateResult, { ok: true }> | { ok: true };

export async function createTask(title: string): Promise<CreateTaskResult> {
  const result = getTaskList().create(title);
  if (!result.ok) return result;
  revalidatePath("/");
  return { ok: true };
}
