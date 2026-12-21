"use client";

import { useLocale } from "next-intl";
import { useEffect, useLayoutEffect } from "react";
import { coverNewPage, endLangSwitch, isLangSwitching, uncoverNewPage } from "./lang-switch";

const logoMask = { maskImage: "url(/brand/wafa-logo.webp)", WebkitMaskImage: "url(/brand/wafa-logo.webp)" };

/**
 * Covers the page with the logo while the site's language changes (not when the site opens). Always in the page and invisible,
 * until <html> gets the lang-switching class (from LocaleSwitch, or from the script in <head>). The styles are in
 * globals.css.
 */
export function LangTransitionOverlay() {
  const locale = useLocale();

  // Before the new language's first paint.
  useLayoutEffect(() => {
    if (isLangSwitching()) coverNewPage();
  }, [locale]);

  // The page is here: the logo stays a moment and fades out, then the overlay lifts off.
  useEffect(() => {
    if (isLangSwitching()) return uncoverNewPage();
  }, [locale]);

  // A page the browser kept in memory and brings back (the back button) must not come back covered.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) endLangSwitch();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  return (
    <div aria-hidden className="lang-overlay bg-bg print:hidden">
      <span className="lang-overlay-logo relative block size-34">
        <span className="absolute inset-0 bg-brand mask-contain mask-center mask-no-repeat" style={logoMask} />
        <span
          className="absolute inset-0 bg-amber mask-contain mask-center mask-no-repeat"
          style={{ ...logoMask, clipPath: "inset(80% 64% 0 0)" }}
        />
      </span>
    </div>
  );
}
