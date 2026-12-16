import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A framed list of label: value rows, e.g. a payment's details. Holds `DetailRow`s. */
export function DetailList({ className, children }: { className?: string; children: ReactNode }) {
  return <dl className={cn("divide-y divide-border rounded-lg border border-border", className)}>{children}</dl>;
}

/** One row of a `DetailList`: the label on the start side, the value on the end side. */
export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-3 py-2.5 text-sm">
      <dt className="shrink-0 text-fg-muted">{label}</dt>
      <dd className="min-w-0 text-end font-medium text-fg">{children}</dd>
    </div>
  );
}
