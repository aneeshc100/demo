"use client";

import { useState, useTransition, type FormEvent } from "react";
import { createTask } from "@/app/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function QuickAdd() {
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    startTransition(async () => {
      const result = await createTask(title);
      if (result.ok) {
        setTitle("");
        setError(null);
      } else {
        setError(result.errors.title);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-1.5">
      <Label htmlFor="quick-add-title" className="sr-only">
        New Task title
      </Label>
      <Input
        id="quick-add-title"
        name="title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a Task and press Enter"
        autoComplete="off"
        autoFocus
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "quick-add-title-error" : undefined}
        // readOnly rather than disabled: disabling would drop focus from the box.
        readOnly={pending}
        aria-busy={pending}
      />
      {error && (
        <p id="quick-add-title-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
