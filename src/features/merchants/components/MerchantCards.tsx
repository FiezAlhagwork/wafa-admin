"use client";

import { CaretLeft } from "@phosphor-icons/react/ssr";
import { CardList, CardListSkeleton, LinkCard, Skeleton, type OpenTarget } from "@/components/ui";
import type { AdminMerchant } from "@/lib/api/types";
import { MerchantContact, MerchantIdentity, MerchantPackage, MerchantStatus, RegisteredAt } from "./MerchantParts";

// The small-screen layout of the same list the table shows from `lg`. The whole card is the link.

type MerchantCardsProps = {
  merchants: AdminMerchant[];
  open: (merchant: AdminMerchant) => OpenTarget;
};

export function MerchantCards({ merchants, open }: MerchantCardsProps) {
  return (
    <CardList>
      {merchants.map((merchant) => (
        <LinkCard
          key={merchant.id}
          label={`عرض التاجر ${merchant.business_name}`}
          {...open(merchant)}
          contentClassName="flex flex-col gap-3 p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <MerchantIdentity merchant={merchant} />
            <MerchantStatus merchant={merchant} className="shrink-0 items-end" />
          </div>

          <MerchantContact merchant={merchant} />

          {merchant.package && (
            <div className="text-sm">
              <MerchantPackage merchant={merchant} />
            </div>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-divider pt-3">
            <span className="flex flex-wrap items-baseline gap-x-2 text-sm">
              <span className="text-xs text-fg-muted">سجّل</span>
              <RegisteredAt merchant={merchant} />
            </span>
            <span className="flex shrink-0 items-center gap-1 text-sm font-bold text-brand">
              عرض
              <CaretLeft aria-hidden className="size-4" />
            </span>
          </div>
        </LinkCard>
      ))}
    </CardList>
  );
}

export function MerchantCardsSkeleton() {
  return (
    <CardListSkeleton className="flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10.5 rounded-xl" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <Skeleton className="h-4 w-44" />
      <Skeleton className="h-4 w-28" />
      <div className="flex items-center justify-between gap-3 border-t border-divider pt-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-12" />
      </div>
    </CardListSkeleton>
  );
}
