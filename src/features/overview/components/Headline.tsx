"use client";

import Link from "next/link";
import { CreditCard, Hourglass, Storefront } from "@phosphor-icons/react/ssr";
import { StatCard, type Status } from "@/components/ui";
import type { AdminOverview } from "@/lib/api/types";
import { usePermission } from "@/lib/auth/can";
import { formatMonth, formatNumber, formatSyp, formatUsd } from "@/lib/format";

/**
 * Four headline numbers. The ink card is the month's income for those who may see it (`finance` is null without
 * `view-financials`), otherwise the merchant total. USD and SYP are never added: the pounds big, the dollars under.
 */
export function Headline({ data }: { data: AdminOverview | undefined }) {
  const canSeeFinance = usePermission("view-financials");
  const loading = !data;
  const count = (status: Status) => formatNumber(data?.merchants.by_status[status] ?? 0);
  const alerts = data?.alerts;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {canSeeFinance ? (
        // The whole card opens the finance report (this month is its default period)
        <Link
          href="/admin/finance"
          aria-label="فتح التقرير المالي"
          className="group rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
        >
          <StatCard
            tone="accent"
            className="h-full transition-transform group-hover:-translate-y-0.5 motion-reduce:transition-none"
            label={data?.finance ? `دخل ${formatMonth(data.finance.month)}` : "دخل الشهر"}
            value={data?.finance ? formatSyp(data.finance.amount_syp) : "—"}
            hint={
              data?.finance && `${formatUsd(data.finance.price_usd)} · ${formatNumber(data.finance.count)} دفعة مقبولة`
            }
            loading={loading}
          />
        </Link>
      ) : (
        <StatCard
          tone="accent"
          label="إجمالي التجار"
          value={formatNumber(data?.merchants.total ?? 0)}
          hint={data && `${formatNumber(data.merchants.registering)} قيد التسجيل`}
          loading={loading}
        />
      )}
      <StatCard
        label="التجار الفعّالون"
        value={count("ACTIVE")}
        icon={<Storefront />}
        iconTone="teal"
        hint={data && `من ${formatNumber(data.merchants.total)} تاجر مسجّل`}
        loading={loading}
      />
      <StatCard
        label="في فترة التجربة"
        value={count("TRIAL")}
        icon={<Hourglass />}
        iconTone="info"
        hint={data && `${formatNumber(data.trials_ending_this_week.count)} تنتهي تجربتهم هذا الأسبوع`}
        loading={loading}
      />
      <StatCard
        label="دفعات بانتظار المراجعة"
        value={formatNumber(alerts?.payments_pending ?? 0)}
        tone={alerts?.payments_pending ? "warning" : "default"}
        icon={<CreditCard />}
        iconTone="warning"
        hint={
          alerts &&
          `${formatNumber(alerts.payments_overdue)} متأخرة · ${formatNumber(alerts.payments_duplicate_reference)} بمرجع مكرر`
        }
        loading={loading}
      />
    </div>
  );
}
