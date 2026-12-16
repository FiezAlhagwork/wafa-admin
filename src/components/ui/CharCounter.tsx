import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A field hint with the typed length at its end ("12/255"), red once it is over the limit. */
export function CharCounter({ length, max, children }: { length: number; max: number; children: ReactNode }) {
  return (
    <span className="flex items-start justify-between gap-3">
      <span>{children}</span>
      <span className={cn("shrink-0 tabular-nums", length > max && "text-danger")}>
        <bdi dir="ltr">
          {length}/{max}
        </bdi>
      </span>
    </span>
  );
}
