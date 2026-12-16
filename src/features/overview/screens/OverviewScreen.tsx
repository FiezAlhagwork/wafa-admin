"use client";

import { ButtonLink, QueryError } from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import { useAdmin } from "@/lib/auth/admin-provider";
import { Can, usePermission } from "@/lib/auth/can";
import { formatDate, formatNumber } from "@/lib/format";
import { Attention } from "../components/Attention";
import { Headline } from "../components/Headline";
import { MerchantsByStatus } from "../components/MerchantsByStatus";
import { PendingPayments } from "../components/PendingPayments";
import { TrialsEnding } from "../components/TrialsEnding";
import { useOverview } from "../hooks";

/** The home page: headline numbers, merchants by status, what needs attention, the payment queue and trials ending. */
export function OverviewScreen() {
  const { user } = useAdmin();
  const canReview = usePermission("review-payments");
  const overview = useOverview();
  const data = overview.data;
  const pending = data?.alerts.payments_pending ?? 0;

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        title={`أهلاً ${user.name.trim().split(/\s+/)[0]}`}
        description={`هذه حالة المنصة اليوم، ${formatDate(new Date().toISOString())}.`}
        actions={
          canReview && (
            <ButtonLink variant="accent" size="lg" href="/admin/payments">
              مراجعة الدفعات
              {pending > 0 && (
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-ink px-1.5 text-xs text-neutral-0 tabular-nums">
                  {formatNumber(pending)}
                </span>
              )}
            </ButtonLink>
          )
        }
      />

      {/* Only with nothing to show: a failed background refetch keeps the numbers already on screen */}
      {overview.isError && !data ? (
        <QueryError query={overview} />
      ) : (
        <>
          <Headline data={data} />
          <MerchantsByStatus data={data?.merchants} />
          <div className="grid items-start gap-5 xl:grid-cols-3">
            <div className="flex flex-col gap-5 xl:col-span-2">
              <Can permission="review-payments">
                <PendingPayments />
              </Can>
              <Attention data={data?.alerts} />
            </div>
            <TrialsEnding data={data?.trials_ending_this_week} />
          </div>
        </>
      )}
    </div>
  );
}
