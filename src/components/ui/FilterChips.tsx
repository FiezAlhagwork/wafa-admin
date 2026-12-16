import type { ReactNode } from "react";
import { X } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/cn";
import { Button, type ButtonSize } from "./Button";

const activeStyle = "border-brand bg-brand-soft text-brand hover:bg-brand-soft";

/** A row of filter buttons, named for screen readers ("نوع الحساب"). */
export function ChipGroup({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {children}
    </div>
  );
}

type FilterChipProps = {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
};

/** One choice of a filter ("الكل" · "التجار" · "الزبائن"): a round button, pressed when it is the current value. */
export function FilterChip({ active, onClick, children }: FilterChipProps) {
  return (
    <Button
      size="sm"
      variant="secondary"
      aria-pressed={active}
      className={cn("rounded-full", active && activeStyle)}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

type FilterFlagProps = {
  active: boolean;
  icon: ReactNode;
  onClick: () => void;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
};

/** A filter that is on or off ("تنتهي تجربته هذا الأسبوع"): dashed while off, brand with an × while on. */
export function FilterFlag({ active, icon, onClick, size, className, children }: FilterFlagProps) {
  return (
    <Button
      size={size}
      variant="secondary"
      aria-pressed={active}
      icon={icon}
      className={cn(
        active
          ? `${activeStyle} active:bg-brand-soft`
          : "border-dashed border-neutral-400 font-medium text-neutral-700",
        className,
      )}
      onClick={onClick}
    >
      {children}
      {active && <X aria-hidden className="size-3.5" />}
    </Button>
  );
}

type FilterPillProps = {
  /** Names the remove button ("إزالة فلتر التاجر"). */
  removeLabel: string;
  onRemove: () => void;
  /** `md` stands beside a Select (same height); `sm` beside chips. */
  size?: "sm" | "md";
  children: ReactNode;
};

/** A filter that came from a link (one merchant, one record): its name, and an × that removes it. */
export function FilterPill({ removeLabel, onRemove, size = "sm", children }: FilterPillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-brand bg-brand-soft text-sm font-medium text-brand",
        size === "md" ? "h-10.5 ps-4 pe-1.5" : "h-8 ps-3 pe-1",
      )}
    >
      {children}
      <button
        type="button"
        aria-label={removeLabel}
        onClick={onRemove}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center rounded-full outline-none hover:bg-brand/10 focus-visible:ring-2 focus-visible:ring-focus",
          size === "md" ? "size-7" : "size-6",
        )}
      >
        <X aria-hidden className="size-3.5" />
      </button>
    </span>
  );
}
