"use client";

import { List, X } from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { focusRing } from "@/components/ui/styles";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { LocaleSwitch } from "./LocaleSwitch";
import { NavLinks } from "./NavLinks";
import { focusRingOnBlue } from "./styles";

type MobileMenuProps = {
  links: { section: string; label: string }[];
  /** Accessible names of the two buttons. Text comes from the server (no messages in the browser). */
  openLabel: string;
  closeLabel: string;
  navLabel: string;
  /** The button to this page in the other language, as in the header. */
  localeSwitch: { pathname: string; locale: Locale; label: string; ariaLabel: string };
  /** The WhatsApp chat, when there is a number to write to. */
  contact?: { href: string; label: string };
};

/** The menu is for screens below Tailwind's lg. */
const wideScreen = "(min-width: 64rem)";

/** How long the menu takes to close, in ms (globals.css). */
const closingTime = 850;

/** The buttons at the end of the menu. */
const pill = cn(
  "flex w-full items-center justify-center rounded-full bg-brand text-lg font-semibold text-bg transition-[background-color,scale] hover:bg-brand-hover active:scale-[0.98] motion-reduce:transition-none",
  focusRing,
);

const noSubscription = () => () => {};

/**
 * Menu button and full-screen panel for small screens. The panel slides in from the reading start (the right in
 * Arabic), then its links come in one by one; closing plays it backwards. The motion is in globals.css.
 */
export function MobileMenu({ links, openLabel, closeLabel, navLabel, localeSwitch, contact }: MobileMenuProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedOn, setOpenedOn] = useState(pathname);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // The panel is a portal, and the server has no document to put it in.
  const inBrowser = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );

  if (openedOn !== pathname) {
    setOpenedOn(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const button = buttonRef.current;
    const close = () => setOpen(false);
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const wide = window.matchMedia(wideScreen);
    const overflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector("a")?.focus({ preventScroll: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", close);
    wide.addEventListener("change", close);

    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", close);
      wide.removeEventListener("change", close);
      button?.focus({ preventScroll: true });
    };
  }, [open]);

  /** The language changes once the menu is out of the way. */
  function closeBeforeSwitch() {
    setOpen(false);
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : closingTime;
  }

  const buttonCount = contact ? 2 : 1;
  /** The place of a button among the items that come in one by one, after the links. */
  const place = (index: number) =>
    ({ "--i": links.length + index, "--from-end": buttonCount - 1 - index }) as CSSProperties;

  /** Tab goes round inside the panel: the page under it can't be seen. */
  function keepFocusInside(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") return;
    const items = event.currentTarget.querySelectorAll<HTMLElement>("a, button");
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={openLabel}
        aria-expanded={open}
        aria-controls="site-mobile-menu"
        onClick={() => setOpen(true)}
        className={cn(
          "grid size-11 place-items-center rounded-full text-neutral-0 transition-colors hover:bg-neutral-0/10 active:bg-neutral-0/20",
          focusRingOnBlue,
        )}
      >
        <List aria-hidden className="size-6" />
      </button>

      {/* On <body>: the header moves with a transform, and a fixed panel inside it would move along. */}
      {inBrowser &&
        createPortal(
          <div
            ref={panelRef}
            id="site-mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={navLabel}
            inert={!open}
            data-open={open ? "" : undefined}
            onKeyDown={keepFocusInside}
            className="mobile-menu bg-bg lg:hidden print:hidden"
          >
            <button
              type="button"
              aria-label={closeLabel}
              onClick={() => setOpen(false)}
              className={cn(
                "absolute end-5 top-5 grid size-12 place-items-center rounded-full bg-brand text-neutral-0 transition-colors hover:bg-brand-hover",
                focusRing,
              )}
            >
              <X aria-hidden weight="bold" className="size-5" />
            </button>

            <div className="flex min-h-dvh flex-col px-6 pt-28 pb-[calc(2rem+env(safe-area-inset-bottom))]">
              <nav aria-label={navLabel} className="flex flex-col items-start gap-3 pb-10">
                <NavLinks links={links} variant="menu" onNavigate={() => setOpen(false)} itemsAfter={buttonCount} />
              </nav>

              {/* The wrappers carry the menu's motion, so the buttons keep their own press effect. */}
              <div className="mt-auto flex flex-col gap-4">
                <div className="mobile-menu-link" style={place(0)}>
                  <LocaleSwitch {...localeSwitch} className={cn(pill, "h-14")} beforeSwitch={closeBeforeSwitch} />
                </div>
                {contact && (
                  <div className="mobile-menu-link" style={place(1)}>
                    <a
                      href={contact.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOpen(false)}
                      className={cn(pill, "h-12")}
                    >
                      {contact.label}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
