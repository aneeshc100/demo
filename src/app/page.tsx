import { Suspense } from "react";
import { LookPrototype } from "./_prototype-look/look-prototype";

// PROTOTYPE: the look-and-feel variants wrap the real page; no ?variant= renders it unchanged.
export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<p className="p-10 text-sm text-muted-foreground">Loading Tasks…</p>}>
      <LookPrototype searchParams={searchParams} />
    </Suspense>
  );
}
