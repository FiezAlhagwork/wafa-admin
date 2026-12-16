"use client";

import { Hourglass } from "@phosphor-icons/react/ssr";
import { Card, FilterFlag, SearchField, Select, Tabs } from "@/components/ui";
import { useSearchText } from "@/lib/hooks/useSearchText";
import { filterOptions, toId, toOptionValue } from "@/lib/options";
import type { MerchantFilters as Filters } from "../filters";
import { useMerchantLookups } from "../hooks";
import { statusOptions } from "../labels";

type MerchantFiltersProps = {
  filters: Filters;
  onChange: (filters: Filters) => void;
};

/**
 * Status tabs, search, "trial ends this week", and governorate, business type and package (lists from
 * `GET /admin/lookups`). The search waits for a pause in typing before it reaches the URL.
 */
export function MerchantFilters({ filters, onChange }: MerchantFiltersProps) {
  const search = useSearchText(filters.q, (q) => onChange({ ...filters, q }));

  // Any other filter change sends what is typed with it and drops the pending search: a tab clicked while typing is
  // kept, never undone by an older timer
  const commit = (next: Omit<Filters, "q">) => onChange({ ...next, q: search.flush() });

  return (
    <Card className="overflow-hidden">
      <Tabs
        label="حالة التاجر"
        value={filters.status}
        onValueChange={(status) => commit({ ...filters, status })}
        items={statusOptions}
        className="px-3"
      />

      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-start">
        <SearchField
          search={search}
          label="بحث في التجار"
          placeholder="اسم النشاط أو البريد أو رقم الهاتف"
          className="min-w-0 sm:flex-1 sm:basis-72"
        />

        <FilterFlag
          active={filters.trialEnding}
          icon={<Hourglass className="size-4.5" />}
          onClick={() => commit({ ...filters, trialEnding: !filters.trialEnding })}
        >
          تنتهي تجربته هذا الأسبوع
        </FilterFlag>
      </div>

      <LookupFilters filters={filters} onChange={commit} />
    </Card>
  );
}

/** Left out while the lists load or if they fail: the rest of the filters still work. */
function LookupFilters({ filters, onChange }: { filters: Filters; onChange: (filters: Filters) => void }) {
  const lookups = useMerchantLookups();
  if (!lookups.data) return null;
  const { governorates, business_types: types, packages } = lookups.data;

  return (
    <div className="grid gap-3 border-t border-divider px-4 py-3 sm:grid-cols-3">
      <Select
        label="المحافظة"
        value={toOptionValue(filters.governorateId)}
        options={filterOptions("كل المحافظات", governorates)}
        onValueChange={(value) => onChange({ ...filters, governorateId: toId(value) })}
      />
      <Select
        label="نوع النشاط"
        value={toOptionValue(filters.businessTypeId)}
        options={filterOptions("كل الأنواع", types)}
        onValueChange={(value) => onChange({ ...filters, businessTypeId: toId(value) })}
      />
      <Select
        label="الباقة"
        value={toOptionValue(filters.packageId)}
        options={filterOptions("كل الباقات", packages)}
        onValueChange={(value) => onChange({ ...filters, packageId: toId(value) })}
      />
    </div>
  );
}
