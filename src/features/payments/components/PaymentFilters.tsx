"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ClockCountdown, CopySimple, MagnifyingGlass, X } from "@phosphor-icons/react";
import { Button, Card, IconButton, Input, Tabs } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { PaymentFilters as Filters } from "../filters";
import { statusTabs } from "../labels";

const SEARCH_DELAY_MS = 400;

type PaymentFiltersProps = {
  filters: Filters;
  onChange: (filters: Filters) => void;
};

/**
 * Status tabs, search, and the two flags the home page counts (overdue, duplicate reference). The search waits for a
 * pause in typing before it reaches the URL; every filter is applied by the server.
 */
export function PaymentFilters({ filters, onChange }: PaymentFiltersProps) {
  const [text, setText] = useState(filters.q);
  // The last search this box sent: when the URL catches up with it, the box keeps what was typed since
  const [sentQ, setSentQ] = useState(filters.q);

  // The URL changed from outside (back button, a link): the box follows it
  const [seenQ, setSeenQ] = useState(filters.q);
  if (filters.q !== seenQ) {
    setSeenQ(filters.q);
    if (filters.q !== sentQ) setText(filters.q);
  }

  // The search reaches the URL after a pause in typing. The cleanup also stops a pending search once the screen is gone.
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    if (text === filters.q) return;
    pending.current = setTimeout(() => {
      setSentQ(text);
      onChange({ ...filters, q: text });
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(pending.current);
  }, [text, filters, onChange]);

  // Any other change sends what is typed with it and drops the pending search, so an older timer never undoes it
  const commit = (next: Filters) => {
    clearTimeout(pending.current);
    setSentQ(next.q);
    onChange(next);
  };

  const clear = () => {
    setText("");
    commit({ ...filters, q: "" });
  };

  const tooShort = text.trim().length === 1;
  const queue = filters.status === "PENDING";

  return (
    <Card className="overflow-hidden">
      <Tabs
        label="حالة الدفعات"
        value={filters.status}
        // Overdue only exists in the queue: leaving it drops that flag
        onValueChange={(status) => commit({ ...filters, status, q: text, overdue: status === "PENDING" && filters.overdue })}
        items={statusTabs}
        className="px-3"
      />

      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-start">
        <div className="flex min-w-0 flex-col gap-1 sm:flex-1 sm:basis-72">
          <div className="relative">
            <Input
              type="search"
              aria-label="بحث في الدفعات"
              placeholder="اسم المحل أو بريده أو رقمه، أو رقم المرجع"
              startIcon={<MagnifyingGlass />}
              value={text}
              onChange={(event) => setText(event.target.value)}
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

        <div className="flex flex-wrap gap-2">
          {queue && (
            <Flag
              active={filters.overdue}
              icon={<ClockCountdown className="size-4.5" />}
              onClick={() => commit({ ...filters, q: text, overdue: !filters.overdue })}
            >
              متأخرة
            </Flag>
          )}
          <Flag
            active={filters.duplicate}
            icon={<CopySimple className="size-4.5" />}
            onClick={() => commit({ ...filters, q: text, duplicate: !filters.duplicate })}
          >
            مرجع مكرر
          </Flag>
        </div>
      </div>
    </Card>
  );
}

/** A dashed toggle that fills in brand colors when on, like "تنتهي تجربته هذا الأسبوع" on the merchants list. */
function Flag({ active, icon, onClick, children }: { active: boolean; icon: ReactNode; onClick: () => void; children: ReactNode }) {
  return (
    <Button
      variant="secondary"
      aria-pressed={active}
      icon={icon}
      className={cn(
        active
          ? "border-brand bg-brand-soft text-brand hover:bg-brand-soft active:bg-brand-soft"
          : "border-dashed border-neutral-400 font-medium text-neutral-700",
      )}
      onClick={onClick}
    >
      {children}
      {active && <X aria-hidden className="size-3.5" />}
    </Button>
  );
}
