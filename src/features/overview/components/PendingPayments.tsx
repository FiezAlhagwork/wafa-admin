"use client";

import type { ReactNode } from "react";
import { CheckCircle, CreditCard } from "@phosphor-icons/react/ssr";
import { Avatar, Card, CardHeader, EmptyState, ErrorState, MoreLink } from "@/components/ui";
import { usePendingPreview } from "@/features/payments/hooks";
import { formatDuration } from "@/features/payments/labels";
import { getErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/cn";
import { formatRelativeDays, formatSyp, formatUsd } from "@/lib/format";
import { RowsSkeleton } from "./OverviewParts";

const PENDING_PREVIEW = 5;

/** The oldest payments of the queue (the queue's own order). Only for those who review payments. */
export function PendingPayments() {
  const query = usePendingPreview(PENDING_PREVIEW);
  const payments = query.data?.items ?? [];

  let body: ReactNode;
  if (query.isPending) {
    body = <RowsSkeleton />;
  } else if (query.isError) {
    body = (
      <ErrorState
        className="py-8"
        description={getErrorMessage(query.error)}
        onRetry={() => void query.refetch()}
        retrying={query.isFetching}
      />
    );
  } else if (payments.length === 0) {
    body = <EmptyState className="py-8" icon={<CheckCircle />} title="لا توجد دفعات بانتظار المراجعة" />;
  } else {
    body = (
      <ul className="divide-y divide-divider">
        {payments.map((payment) => (
          <li key={payment.id} className="flex items-center gap-3.5 px-5 py-3.5">
            <Avatar name={payment.merchant?.business_name ?? "—"} seed={payment.merchant?.id} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate font-bold text-fg">{payment.merchant?.business_name ?? "—"}</span>
              <span className="truncate text-[13px] text-fg-muted">
                {payment.package.name} · {formatDuration(payment.duration_months)}
              </span>
            </div>
            <div className="flex flex-col items-end gap-0.5 tabular-nums">
              <span className="font-bold whitespace-nowrap text-fg">{formatSyp(payment.amount_syp)}</span>
              <span className="text-xs text-fg-muted">{formatUsd(payment.price_usd)}</span>
            </div>
            <span
              className={cn(
                "hidden w-24 text-end text-[13px] sm:block",
                payment.overdue ? "font-bold text-warning" : "text-fg-muted",
              )}
            >
              {formatRelativeDays(payment.created_at)}
            </span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader
        icon={<CreditCard />}
        iconTone="warning"
        title="دفعات بانتظار المراجعة"
        description="الأقدم أولاً"
        actions={<MoreLink href="/admin/payments">عرض الكل</MoreLink>}
      />
      {body}
    </Card>
  );
}
