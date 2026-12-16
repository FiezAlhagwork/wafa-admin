import type { ReactNode } from "react";
import Link from "next/link";

/**
 * What opening a record does: go to its page, or open something on this page (a dialog). A page is a real link, so it
 * prefetches and opens in a new tab; `onNavigate` lets the dev preview, which has no real pages, show it in place.
 */
export type OpenTarget =
  | { href: string; onNavigate?: () => void; onClick?: never }
  | { onClick: () => void; href?: never; onNavigate?: never };

/** The link or the button behind an OpenTarget, with the same look either way. */
export function Opener({
  target,
  label,
  className,
  children,
}: {
  target: OpenTarget;
  label?: string;
  className?: string;
  children?: ReactNode;
}) {
  if (target.href === undefined) {
    return (
      <button type="button" aria-label={label} onClick={target.onClick} className={className}>
        {children}
      </button>
    );
  }
  const { onNavigate } = target;
  return (
    <Link
      href={target.href}
      aria-label={label}
      className={className}
      onNavigate={
        onNavigate &&
        ((event) => {
          event.preventDefault();
          onNavigate();
        })
      }
    >
      {children}
    </Link>
  );
}
