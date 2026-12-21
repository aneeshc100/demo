import { Suspense } from "react";
import { QuickAdd } from "@/components/quick-add";
import { TaskCounts } from "@/components/task-counts";
import { TaskListView } from "@/components/task-list-view";

export default function Home() {
  return (
    <div className="flex-1 bg-muted">
      <main className="mx-auto grid w-full max-w-4xl gap-8 px-4 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-10">
        <h1 className="text-3xl font-bold tracking-tight lg:col-span-2">Task List</h1>

        {/* First in the DOM so Quick Add sits above the timeline on narrow screens. */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-10 lg:col-start-2 lg:row-start-2 lg:h-fit">
          <div className="rounded-xl border bg-card p-4 shadow-xs">
            <h2 className="mb-2 text-sm font-semibold">New Task</h2>
            <QuickAdd />
          </div>
          <Suspense>
            <TaskCounts />
          </Suspense>
        </aside>

        <div className="lg:col-start-1 lg:row-start-2">
          <Suspense fallback={<p className="text-sm text-muted-foreground">Loading Tasks…</p>}>
            <TaskListView />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
