"use client";

import { langSwitchScript } from "./lang-switch";

/**
 * Runs while the browser reads the HTML. In the browser React renders it as plain text, since it has already run
 * (and React warns about a script it would never run).
 */
export function LangSwitchScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: langSwitchScript }}
    />
  );
}
