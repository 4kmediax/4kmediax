"use client";

import { useActionState } from "react";
import type { ActionState } from "@/app/admin/actions";

export function ActionForm({ action, submit, children, danger, className = "space-y-3" }: {
  action: (s: ActionState, d: FormData) => Promise<ActionState>;
  submit: string;
  children?: React.ReactNode;
  danger?: boolean;
  className?: string;
}) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form action={run} className={className}>
      {children}
      <button disabled={pending} className={`btn min-h-11 px-5 py-2 text-sm ${danger ? "border border-danger text-danger hover:bg-danger/10" : "btn-brand"}`}>
        {pending ? "Saving…" : submit}
      </button>
      <p role="status" className={`text-sm ${state.error ? "text-danger" : "text-brand"}`}>{state.error ?? state.ok}</p>
    </form>
  );
}
