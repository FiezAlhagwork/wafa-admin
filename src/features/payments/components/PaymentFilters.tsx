"use client";

import { ClockCountdown, CopySimple } from "@phosphor-icons/react/ssr";
import { Card, FilterFlag, SearchField, Tabs } from "@/components/ui";
import { useSearchText } from "@/lib/hooks/useSearchText";
import type { PaymentFilters as Filters } from "../filters";
import { statusTabs } from "../labels";

type PaymentFiltersProps = {
  filters: Filters;
  onChange: (filters: Filters) => void;
};

/**
 * Status tabs, search, and the two flags the home page counts (overdue, duplicate reference). The search waits for a
 * pause in typing before it reaches the URL; every filter is applied by the server.
 */
export function PaymentFilters({ filters, onChange }: PaymentFiltersProps) {
  const search = useSearchText(filters.q, (q) => onChange({ ...filters, q }));

  // Any other change sends what is typed with it and drops the pending search, so an older timer never undoes it
  const commit = (next: Omit<Filters, "q">) => onChange({ ...next, q: search.flush() });
  const queue = filters.status === "PENDING";

  return (
    <Card className="overflow-hidden">
      <Tabs
        label="حالة الدفعات"
        value={filters.status}
        // Overdue only exists in the queue: leaving it drops that flag
        onValueChange={(status) => commit({ ...filters, status, overdue: status === "PENDING" && filters.overdue })}
        items={statusTabs}
        className="px-3"
      />

      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-start">
        <SearchField
          search={search}
          label="بحث في الدفعات"
          placeholder="اسم المحل أو بريده أو رقمه، أو رقم المرجع"
          className="min-w-0 sm:flex-1 sm:basis-72"
        />

        <div className="flex flex-wrap gap-2">
          {queue && (
            <FilterFlag
              active={filters.overdue}
              icon={<ClockCountdown className="size-4.5" />}
              onClick={() => commit({ ...filters, overdue: !filters.overdue })}
            >
              متأخرة
            </FilterFlag>
          )}
          <FilterFlag
            active={filters.duplicate}
            icon={<CopySimple className="size-4.5" />}
            onClick={() => commit({ ...filters, duplicate: !filters.duplicate })}
          >
            مرجع مكرر
          </FilterFlag>
        </div>
      </div>
    </Card>
  );
}
