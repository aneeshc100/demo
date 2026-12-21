"use client";
// PROTOTYPE tooling — floating variant switcher for ?variant= UI prototypes. Never rendered in production.
import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Variant = { key: string; name: string };

export function PrototypeSwitcher({ variants, current }: { variants: Variant[]; current: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const index = Math.max(0, variants.findIndex((v) => v.key === current));
  const sample = params.get("data") !== "real";

  function go(next: Record<string, string | null>) {
    const p = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v === null) p.delete(k);
      else p.set(k, v);
    }
    const q = p.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  }
  const step = (d: number) => {
    const v = variants[(index + d + variants.length) % variants.length];
    go({ variant: v.key === "current" ? null : v.key });
  };

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const el = document.activeElement as HTMLElement | null;
      const typing = el && (el.matches("textarea, [contenteditable]") || (el instanceof HTMLInputElement && el.value !== ""));
      if (typing) return; // an empty Quick Add box (autofocused) still lets arrows cycle
      e.preventDefault();
      step(e.key === "ArrowLeft" ? -1 : 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (process.env.NODE_ENV === "production") return null;

  const v = variants[index];
  return (
    <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border-2 border-fuchsia-500 bg-black px-1.5 py-1.5 font-mono text-xs text-white shadow-2xl">
      <button onClick={() => step(-1)} className="rounded-full px-3 py-1 hover:bg-white/15" aria-label="Previous variant">
        ←
      </button>
      <span className="min-w-52 text-center">
        <span className="text-fuchsia-400">PROTOTYPE</span> {v.key === "current" ? "—" : v.key} ({v.name}) · {index + 1}/{variants.length}
      </span>
      <button onClick={() => step(1)} className="rounded-full px-3 py-1 hover:bg-white/15" aria-label="Next variant">
        →
      </button>
      {v.key !== "current" && (
        <button
          onClick={() => go({ data: sample ? "real" : null })}
          className="ml-1 rounded-full bg-white/10 px-3 py-1 hover:bg-white/20"
          title="Toggle in-memory sample Tasks"
        >
          {sample ? "real + sample" : "real only"}
        </button>
      )}
    </div>
  );
}
