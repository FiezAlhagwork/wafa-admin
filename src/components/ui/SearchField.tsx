"use client";

import { MagnifyingGlass, X } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/cn";
import { IconButton } from "./IconButton";
import { Input } from "./Input";

/** What `useSearchText` returns: the box's text and handlers. */
type SearchText = {
  text: string;
  type: (text: string) => void;
  clear: () => void;
  tooShort: boolean;
};

type SearchFieldProps = {
  /** From `useSearchText`: the screen keeps the hook, so it can also `flush()` with another filter. */
  search: SearchText;
  /** The box has no visible label: this names it for screen readers. */
  label: string;
  placeholder: string;
  className?: string;
};

/** A list's search box: a clear button while it has text, and a hint while the text is too short to send. */
export function SearchField({ search, label, placeholder, className }: SearchFieldProps) {
  const { text, type, clear, tooShort } = search;

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className="relative">
        <Input
          type="search"
          aria-label={label}
          placeholder={placeholder}
          startIcon={<MagnifyingGlass />}
          value={text}
          onChange={(event) => type(event.target.value)}
          className={cn("border-neutral-200 bg-neutral-50 focus-visible:bg-surface", text && "pe-10")}
          autoComplete="off"
        />
        {text && (
          <IconButton
            label="مسح البحث"
            icon={<X className="size-4" />}
            size="sm"
            className="absolute end-1.5 top-1/2 -translate-y-1/2"
            onClick={clear}
          />
        )}
      </div>
      {tooShort && <p className="text-xs text-fg-muted">اكتب حرفين على الأقل للبحث.</p>}
    </div>
  );
}
