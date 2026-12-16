import type { ComponentProps, ReactNode } from "react";

/** Events in order, each with a marker joined to the next by a line. */
export function Timeline(props: ComponentProps<"ol">) {
  return <ol {...props} />;
}

/** One event: its marker (a dot, a number, an icon) on the start side, the line under it, and what happened. */
export function TimelineItem({ marker, children }: { marker: ReactNode; children: ReactNode }) {
  return (
    <li className="flex gap-3.5">
      <span aria-hidden className="flex flex-col items-center">
        {marker}
        <span className="w-0.5 flex-1 bg-divider" />
      </span>
      {children}
    </li>
  );
}
