import { ClockCounterClockwise, Receipt } from "@phosphor-icons/react/ssr";
import { Card, CardHeader, EmptyState, MoreLink, StatusBadge } from "@/components/ui";
import { formatDuration, methodLabels } from "@/features/payments/labels";
import type { AdminMerchantDetail } from "@/lib/api/types";
import { usePermission } from "@/lib/auth/can";
import { formatDateTime, formatSyp, formatUsd } from "@/lib/format";

export function RecentPayments({ merchant }: { merchant: AdminMerchantDetail }) {
  const { payments } = merchant;
  // The full history lives in the finance screen, for those who may see it
  const canSeeAll = usePermission("view-financials");

  return (
    <Card className="overflow-hidden">
      <CardHeader
        icon={<ClockCounterClockwise />}
        iconTone="teal"
        title="آخر الدفعات"
        description={canSeeAll ? "آخر 10 دفعات، والباقي في سجل المالية." : "آخر 10 دفعات."}
        actions={
          canSeeAll &&
          payments.length > 0 && (
            <MoreLink href={`/admin/finance?view=payments&merchant_id=${merchant.id}`}>كل الدفعات</MoreLink>
          )
        }
      />
      {payments.length === 0 ? (
        <EmptyState className="py-8" icon={<Receipt />} title="لا توجد دفعات" />
      ) : (
        <ul className="divide-y divide-divider">
          {payments.map((payment) => (
            <li key={payment.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3.5">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="font-bold text-fg">
                  {payment.package.name} · {formatDuration(payment.duration_months)}
                </span>
                <span className="text-[13px] text-fg-muted">
                  {methodLabels[payment.method]} · {formatDateTime(payment.created_at)}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="flex flex-col items-end tabular-nums">
                  <span className="font-bold whitespace-nowrap text-fg">{formatSyp(payment.amount_syp)}</span>
                  <span className="text-xs text-fg-muted">{formatUsd(payment.price_usd)}</span>
                </span>
                <StatusBadge status={payment.status} className="min-w-20 justify-center" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
