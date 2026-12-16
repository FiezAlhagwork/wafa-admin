"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarX, Hourglass } from "@phosphor-icons/react/ssr";
import { Avatar, Card, CardHeader, EmptyState, MoreLink, Skeleton } from "@/components/ui";
import type { AdminOverview } from "@/lib/api/types";
import { usePermission } from "@/lib/auth/can";
import { formatDate, formatNumber, formatRelativeDays } from "@/lib/format";
import { RowsSkeleton } from "./OverviewParts";

/** The merchants whose trial ends this week, soonest first. */
export function TrialsEnding({ data }: { data: AdminOverview["trials_ending_this_week"] | undefined }) {
  const canOpen = usePermission("view-merchants-and-customers");

  let body: ReactNode;
  if (!data) {
    body = <RowsSkeleton />;
  } else if (data.merchants.length === 0) {
    body = <EmptyState className="py-8" icon={<CalendarX />} title="لا توجد تجارب تنتهي هذا الأسبوع" />;
  } else {
    body = (
      <ul className="divide-y divide-divider">
        {data.merchants.map((merchant) => {
          const content = (
            <>
              <Avatar name={merchant.business_name} seed={merchant.id} size="sm" />
              <span className="min-w-0 flex-1 truncate font-bold text-fg">{merchant.business_name}</span>
              <span className="flex shrink-0 flex-col items-end">
                <span className="text-sm font-bold text-fg">{formatRelativeDays(merchant.trial_ends_at)}</span>
                <span className="text-xs text-fg-muted">{formatDate(merchant.trial_ends_at)}</span>
              </span>
            </>
          );
          return (
            <li key={merchant.id}>
              {canOpen ? (
                <Link
                  href={`/admin/merchants/${merchant.id}`}
                  className="flex items-center gap-3 px-5 py-3 outline-none transition-colors hover:bg-neutral-50 focus-visible:bg-neutral-50"
                >
                  {content}
                </Link>
              ) : (
                <div className="flex items-center gap-3 px-5 py-3">{content}</div>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader
        icon={<Hourglass />}
        iconTone="info"
        title="تنتهي تجربتهم هذا الأسبوع"
        description={data ? `${formatNumber(data.count)} تاجر` : <Skeleton className="h-3.5 w-14" />}
      />
      {body}
      {canOpen && data && data.count > 0 && (
        <div className="flex justify-center border-t border-divider py-3">
          <MoreLink href="/admin/merchants?trial_ending=week">عرضهم في قائمة التجار</MoreLink>
        </div>
      )}
    </Card>
  );
}
