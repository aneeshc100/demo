// PROTOTYPE — "What should the Task List look and feel like?"
// Four radically different variants of the existing "/" route, switchable via ?variant=A|B|C|D
// (no param = the current page). Data is the real Task List plus in-memory sample Tasks (?data=real to hide them).
// Only Quick Add writes to the database; checkboxes are local state. Throwaway: do not merge to main.
import { connection } from "next/server";
import { QuickAdd } from "@/components/quick-add";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { TaskListView } from "@/components/task-list-view";
import { getTaskList } from "@/db/app-task-list";
import { localToday } from "@/lib/today";
import { sampleTasks, type ProtoTask } from "./proto-data";
import { VariantA, name as nameA } from "./variant-a-notebook";
import { VariantB, name as nameB } from "./variant-b-workspace";
import { VariantC, name as nameC } from "./variant-c-focus";
import { VariantD, name as nameD } from "./variant-d-timeline";

const variants = [
  { key: "current", name: "Current page" },
  { key: "A", name: nameA },
  { key: "B", name: nameB },
  { key: "C", name: nameC },
  { key: "D", name: nameD },
];

export async function LookPrototype({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const variant = typeof sp.variant === "string" ? sp.variant.toUpperCase() : "current";

  if (!["A", "B", "C", "D"].includes(variant)) {
    return (
      <>
        <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-10">
          <h1 className="text-2xl font-semibold tracking-tight">Task List</h1>
          <QuickAdd />
          <TaskListView />
        </main>
        <PrototypeSwitcher variants={variants} current="current" />
      </>
    );
  }

  await connection();
  const today = localToday();
  const real: ProtoTask[] = getTaskList()
    .list({ state: "all" }, today)
    .tasks.map((t) => ({ ...t, tags: [], sample: false }));
  const tasks = sp.data === "real" ? real : [...real, ...sampleTasks(today)];
  const props = { tasks, today };

  return (
    <>
      {variant === "A" && <VariantA {...props} />}
      {variant === "B" && <VariantB {...props} />}
      {variant === "C" && <VariantC {...props} />}
      {variant === "D" && <VariantD {...props} />}
      <PrototypeSwitcher variants={variants} current={variant} />
    </>
  );
}
