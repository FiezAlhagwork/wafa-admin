"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { focusRing } from "@/components/ui/styles";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { focusRingOnBlue } from "./styles";

type NavLinksProps = {
  links: { section: string; label: string }[];
  /** Desktop: a row of small links. Mobile: big links that come in one by one when the menu opens. */
  variant: "bar" | "menu";
  onNavigate?: () => void;
  /** Menu: how many more items come in after the links. */
  itemsAfter?: number;
};

/**
 * Links to the home page sections. The link of the section on screen is highlighted
 * (only on the home page, where the sections exist).
 */
export function NavLinks({ links, variant, onNavigate, itemsAfter = 0 }: NavLinksProps) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = links
      .map((link) => document.getElementById(link.section))
      .filter((element): element is HTMLElement => element !== null);
    if (sections.length === 0) return;

    // The current section is the one under a line 40% down the screen, worked out from where every section is now.
    // (Reacting only to sections entering a band picked the wrong one scrolling up: the end of the section above
    // re-entered the band while the next one still filled the screen.) Between linked sections, on the waiting
    // list, nothing is current; past the last one, in the footer, the last stays current.
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const current = sections.find((section) => {
        const box = section.getBoundingClientRect();
        return box.top <= line && box.bottom > line;
      });
      const last = sections[sections.length - 1];
      setActive(current?.id ?? (last.getBoundingClientRect().bottom <= line ? last.id : null));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [links]);

  return links.map((link, index) => {
    const isActive = link.section === active;
    return (
      <Link
        key={link.section}
        href={{ pathname: "/", hash: link.section }}
        aria-current={isActive ? "location" : undefined}
        onClick={onNavigate}
        style={variant === "menu" ? ({ "--i": index, "--from-end": links.length - 1 - index + itemsAfter } as CSSProperties) : undefined}
        className={cn(
          // The bar sits on the blue header pill; the menu panel is a light surface.
          variant === "bar"
            ? cn(
                // Light links on the blue pill; the current section gets a small amber dot under it, like a stamp.
                "relative rounded-full px-4 py-2.5 text-base font-medium transition-colors",
                "after:absolute after:inset-x-0 after:bottom-0.5 after:mx-auto after:size-1.5 after:rounded-full after:bg-amber after:transition-opacity",
                isActive ? "text-neutral-0 after:opacity-100" : "text-neutral-0/75 hover:text-neutral-0 after:opacity-0",
                focusRingOnBlue,
              )
            : cn(
                "mobile-menu-link inline-flex min-h-13 items-center rounded-lg text-[1.75rem] leading-tight font-bold",
                isActive ? "text-brand" : "text-fg hover:text-brand",
                focusRing,
              ),
        )}
      >
        {link.label}
      </Link>
    );
  });
}
