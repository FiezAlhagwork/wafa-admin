import type { ReactNode } from "react";
import Link from "next/link";
import { CaretLeft } from "@phosphor-icons/react/ssr";

/** "عرض الكل ‹" in a card header or footer: opens the full list behind the card. */
export function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 rounded-md text-sm font-bold whitespace-nowrap text-brand outline-none hover:text-brand-hover focus-visible:ring-2 focus-visible:ring-focus"
    >
      {children}
      <CaretLeft aria-hidden className="size-4" />
    </Link>
  );
}
