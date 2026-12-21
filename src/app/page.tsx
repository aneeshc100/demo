import { Suspense } from "react";
import { QuickAdd } from "@/components/quick-add";
import { TaskListView } from "@/components/task-list-view";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Task List</h1>
      <QuickAdd />
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading Tasks…</p>}>
        <TaskListView />
      </Suspense>
    </main>
  );
}
