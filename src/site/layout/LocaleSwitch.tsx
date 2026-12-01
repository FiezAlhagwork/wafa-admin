"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type MouseEvent } from "react";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { langSwitchTimes, startLangSwitch } from "./lang-switch";
import { focusRingOnBlue } from "./styles";

type LocaleSwitchProps = {
  /** Path of the current page without the locale prefix. */
  pathname: string;
  locale: Locale;
  label: string;
  ariaLabel: string;
  /** Replaces the look of the link in the header. */
  className?: string;
  /** Runs on the click. The switch starts after the time it returns, in ms. */
  beforeSwitch?: () => number;
};

/** The link to this page in the other language. The overlay covers the page, then the language changes under it. */
export function LocaleSwitch({ pathname, locale, label, ariaLabel, className, beforeSwitch }: LocaleSwitchProps) {
  const router = useRouter();
  const busy = useRef(false);
  // Arabic has no prefix, so this goes straight to / and not through a redirect from /ar.
  const href = getPathname({ href: pathname, locale });

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    // A new tab or window (Ctrl, Shift, middle click) is the browser's own business.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;

    const start = () => {
      startLangSwitch();
      setTimeout(() => {
        busy.current = false;
        router.push(href + window.location.search);
      }, langSwitchTimes().cover);
    };
    const wait = beforeSwitch?.() ?? 0;
    if (wait > 0) setTimeout(start, wait);
    else start();
  }

  return (
    <Link
      href={href}
      hrefLang={locale}
      lang={locale}
      aria-label={ariaLabel}
      onClick={onClick}
      className={
        className ??
        cn(
          "inline-flex h-11 items-center rounded-full px-3 font-medium text-neutral-0/80 transition-colors hover:text-neutral-0",
          focusRingOnBlue,
        )
      }
    >
      {label}
    </Link>
  );
}
