import type { ComponentProps, ReactNode } from "react";
import { CaretLeft } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/cn";
import { Opener, type OpenTarget } from "./Opener";
import { TableRow } from "./Table";

// A whole row opens its record: the row is `relative`, and one real button in it is stretched over the row with an
// `::after`. Keyboard users tab to that button; the row shows the focus.

type ClickableRowProps = ComponentProps<"tr"> & {
  /** False for a row with nothing to open (it then has no RowOpen button): no pointer, no focus style. */
  clickable?: boolean;
};

/** A table row that opens a record. Put one RowOpenButton or RowOpenName in it. */
export function ClickableRow({ clickable = true, className, ...props }: ClickableRowProps) {
  return (
    <TableRow
      className={cn(
        "relative",
        clickable &&
          "cursor-pointer has-focus-visible:bg-neutral-50 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-focus",
        className,
      )}
      {...props}
    />
  );
}

/** The arrow at the row's end, stretched over the whole row. `label` names the record ("عرض الدفعة #12"). */
export function RowOpenButton({ label, ...target }: { label: string } & OpenTarget) {
  return (
    <Opener
      target={target}
      label={label}
      className="inline-flex cursor-pointer text-fg-subtle outline-none after:absolute after:inset-0 after:content-['']"
    >
      <CaretLeft aria-hidden className="size-4.5" />
    </Opener>
  );
}

/** The record's name as the link or button, stretched over the whole row. */
export function RowOpenName({
  className,
  children,
  ...target
}: { className?: string; children: ReactNode } & OpenTarget) {
  return (
    <Opener
      target={target}
      className={cn(
        // inline-block like a button, so a long name truncates
        "inline-block max-w-full cursor-pointer truncate text-start align-bottom font-bold text-fg outline-none after:absolute after:inset-0 after:content-['']",
        className,
      )}
    >
      {children}
    </Opener>
  );
}
