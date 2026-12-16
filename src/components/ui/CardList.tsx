import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Opener, type OpenTarget } from "./Opener";

// The small-screen form of a list: one floating card per record.

const cardSurface = "rounded-2xl border border-ink/6 bg-surface shadow-card";

/** The list of cards. */
export function CardList({ className, ...props }: ComponentProps<"ul">) {
  return <ul className={cn("flex flex-col gap-3", className)} {...props} />;
}

/** A card that opens nothing. */
export function CardItem({ className, ...props }: ComponentProps<"li">) {
  return <li className={cn(cardSurface, className)} {...props} />;
}

type LinkCardProps = {
  /** What the tap does, for screen readers ("مراجعة دفعة كافيه الياسمين"). */
  label: string;
  /** Draws no surface or press color of its own: `className` draws it (a tile that is dashed while inactive). */
  bare?: boolean;
  className?: string;
  /** The layout of the content box (e.g. `flex flex-col gap-3 p-4`). */
  contentClassName?: string;
  /** The card's content: it ignores the pointer, so every tap reaches the card's link or button. */
  children: ReactNode;
} & (OpenTarget | { href?: never; onClick?: never; onNavigate?: never }); // neither: nothing to open, a plain card

/**
 * A card that opens a record: a transparent link (its page) or button (a dialog) covers the whole card. A control inside the content that must take
 * its own taps (a "cancel" button) gets `pointer-events-auto`.
 */
export function LinkCard({
  label,
  bare = false,
  className,
  contentClassName,
  children,
  href,
  onNavigate,
  onClick,
}: LinkCardProps) {
  const target: OpenTarget | null = href !== undefined ? { href, onNavigate } : onClick ? { onClick } : null;
  const openable = target !== null;
  return (
    <li
      className={cn(
        !bare && cardSurface,
        "relative",
        openable &&
          "transition-colors has-focus-visible:ring-2 has-focus-visible:ring-focus has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-bg",
        openable && !bare && "active:bg-neutral-100",
        className,
      )}
    >
      {target && <Opener target={target} label={label} className="absolute inset-0 rounded-2xl outline-none" />}
      <div className={cn("pointer-events-none", contentClassName)}>{children}</div>
    </li>
  );
}

/** Placeholder cards while the first page loads; `children` is one card's skeleton content. */
export function CardListSkeleton({
  count = 3,
  className,
  children,
}: {
  count?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <ul aria-hidden className="flex flex-col gap-3">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className={cn(cardSurface, className)}>
          {children}
        </li>
      ))}
    </ul>
  );
}
