"use client";

import { useEffect } from "react";

/**
 * After a click on a link to a section of this page (the header, the footer, the pricing buttons), focus goes to the
 * section. Left on the link, the first key pressed afterwards (an arrow to scroll) would draw the link's focus ring,
 * and a footer link would look current. It also starts the next Tab from the section, where the reader now is.
 */
export function SectionLinkFocus() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      // Not defaultPrevented: the router's Link cancels every click it handles itself
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href*='#']");
      if (!(link instanceof HTMLAnchorElement) || link.pathname !== window.location.pathname || !link.hash) return;
      const id = decodeURIComponent(link.hash.slice(1));
      // After the router has moved to the hash; preventScroll keeps the smooth scroll that has already started
      requestAnimationFrame(() => {
        const section = document.getElementById(id);
        if (!section) return;
        if (!section.hasAttribute("tabindex")) section.setAttribute("tabindex", "-1");
        section.focus({ preventScroll: true });
      });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
