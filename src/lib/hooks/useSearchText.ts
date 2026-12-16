"use client";

import { useEffect, useRef, useState } from "react";
import { isTooShort } from "@/lib/search";

/** How long typing must pause before the search is sent. */
export const SEARCH_DELAY_MS = 400;

/**
 * A search box over a value that lives elsewhere (the URL). What is typed is sent after a pause in typing; the value
 * changing from outside (back button, a link) refills the box, unless it is only catching up with what the box sent.
 *
 * - `text` / `type`: the box's value and its change handler.
 * - `clear()`: empties the box and sends `""` at once.
 * - `flush()`: drops the pending search and returns what is typed, for a change that sends the whole filter set (a tab
 *   clicked while typing keeps the text and is never undone by an older timer).
 */
export function useSearchText(value: string, send: (text: string) => void) {
  const [text, setText] = useState(value);
  // The last search this box sent: when the value catches up with it, the box keeps what was typed since
  const [sent, setSent] = useState(value);

  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    if (value !== sent) setText(value);
  }

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // A search still waiting when the screen is gone would pull the user back to it
  useEffect(() => () => clearTimeout(timer.current), []);

  const type = (next: string) => {
    setText(next);
    clearTimeout(timer.current);
    if (next === value) return;
    timer.current = setTimeout(() => {
      setSent(next);
      send(next);
    }, SEARCH_DELAY_MS);
  };

  const flush = () => {
    clearTimeout(timer.current);
    setSent(text);
    return text;
  };

  const clear = () => {
    clearTimeout(timer.current);
    setText("");
    setSent("");
    send("");
  };

  return { text, type, clear, flush, tooShort: isTooShort(text) };
}
