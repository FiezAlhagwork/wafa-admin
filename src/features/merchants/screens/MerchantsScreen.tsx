"use client";

import { MagnifyingGlass, Storefront } from "@phosphor-icons/react/ssr";
import { Button, ByWidth, EmptyState, ListView, type OpenTarget } from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import type { AdminMerchant } from "@/lib/api/types";
import { useUrlFilters } from "@/lib/hooks/useUrlState";
import { MerchantCards, MerchantCardsSkeleton } from "../components/MerchantCards";
import { MerchantFilters } from "../components/MerchantFilters";
import { MerchantsTable, MerchantsTableSkeleton } from "../components/MerchantsTable";
import { emptyFilters, filtersToSearch, hasFilters, parseFilters, toQuery } from "../filters";
import { useMerchants } from "../hooks";

type MerchantsScreenProps = {
  /** Shows a merchant in place of its page `/admin/merchants/{id}` (the dev preview, which has no pages). */
  onOpen?: (id: number) => void;
};

/** Every merchant, newest registration first. Search, status, "trial ends this week" and the lookups filters live in the URL. */
export function MerchantsScreen({ onOpen }: MerchantsScreenProps) {
  const [filters, changeFilters] = useUrlFilters(parseFilters, filtersToSearch);
  const filtered = hasFilters(filters);

  const query = useMerchants(toQuery(filters));
  const merchants = query.data?.items ?? [];

  const open = (merchant: AdminMerchant): OpenTarget => ({
    href: `/admin/merchants/${merchant.id}`,
    onNavigate: onOpen && (() => onOpen(merchant.id)),
  });

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="التجار" description="الأحدث تسجيلاً أولاً، ويشمل من لم يُكمل التسجيل بعد." />
      <MerchantFilters filters={filters} onChange={changeFilters} />
      <ListView
        query={query}
        items={merchants}
        skeleton={<ByWidth cards={<MerchantCardsSkeleton />} table={<MerchantsTableSkeleton />} />}
        empty={
          filtered ? (
            <EmptyState
              icon={<MagnifyingGlass />}
              title="لا يوجد تجار مطابقون"
              description="جرّب بحثاً آخر أو أزل بعض الفلاتر."
              action={
                <Button variant="secondary" onClick={() => changeFilters(emptyFilters)}>
                  مسح الفلاتر
                </Button>
              }
            />
          ) : (
            <EmptyState icon={<Storefront />} title="لا يوجد تجار بعد" description="سيظهر هنا كل من يسجّل في المنصة." />
          )
        }
      >
        <ByWidth
          cards={<MerchantCards merchants={merchants} open={open} />}
          table={<MerchantsTable merchants={merchants} open={open} />}
        />
      </ListView>
    </div>
  );
}
