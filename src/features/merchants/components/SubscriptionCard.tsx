import type { ReactNode } from "react";
import { Package, Receipt } from "@phosphor-icons/react/ssr";
import { Card, CardHeader, EmptyState, ProgressBar, StatusBadge, Timeline, TimelineItem } from "@/components/ui";
import { formatDuration } from "@/features/payments/labels";
import type { AdminMerchantDetail } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { formatDate, formatDayCount, formatNumber } from "@/lib/format";
import { periodTypeLabels, registrationStepLabels } from "../labels";
import { dash } from "./MerchantParts";

/** How far into the current period we are, 0–100, from its own dates. `null` when there is no current period. */
function periodProgress(period: AdminMerchantDetail["periods"][number] | undefined, now = Date.now()): number | null {
  if (!period) return null;
  const start = Date.parse(period.starts_at);
  const end = Date.parse(period.ends_at);
  if (!(end > start) || now < start || now > end) return null;
  return ((now - start) * 100) / (end - start);
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-[13px] text-fg-muted">{label}</dt>
      <dd className="font-bold text-fg">{children}</dd>
    </div>
  );
}

export function SubscriptionCard({ merchant }: { merchant: AdminMerchantDetail }) {
  const { subscription, periods } = merchant;
  const progress = periodProgress(periods[0]);

  return (
    <Card className="overflow-hidden">
      <CardHeader icon={<Package />} title="الاشتراك" />
      {subscription === null ? (
        <EmptyState
          className="py-8"
          icon={<Receipt />}
          title="لم يختر باقة بعد"
          description={`المرحلة التي وقف عندها: ${registrationStepLabels[merchant.registration_step]}.`}
        />
      ) : (
        <>
          <div className="flex flex-wrap gap-5 p-5">
            <div className="flex min-w-0 flex-1 basis-64 flex-col gap-3 rounded-xl bg-neutral-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xl font-black text-fg">{subscription.package?.name ?? "بدون باقة"}</span>
                <StatusBadge status={subscription.status} />
              </div>
              {progress !== null && <ProgressBar value={progress} label="مضى من الفترة الحالية" />}
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span>
                  {subscription.days_remaining === null ? (
                    dash
                  ) : (
                    <>
                      <b className="text-base font-black">{formatDayCount(subscription.days_remaining)}</b>{" "}
                      <span className="text-fg-muted">متبقية</span>
                    </>
                  )}
                </span>
                {merchant.subscription_ends_at && (
                  <span className="text-fg-muted">ينتهي {formatDate(merchant.subscription_ends_at)}</span>
                )}
              </div>
            </div>

            <dl className="grid min-w-0 flex-1 basis-56 grid-cols-2 content-start gap-4">
              {/* No package yet (the trial was used before with the same email, and none was chosen): no limits to show */}
              <Fact label="حدود البطاقات">
                {subscription.package ? formatNumber(subscription.package.cards_limit) : dash}
              </Fact>
              <Fact label="حملات أسبوعية">
                {subscription.package ? formatNumber(subscription.package.weekly_campaigns_limit) : dash}
              </Fact>
              <Fact label="التجربة">{subscription.trial_used ? "مستعملة" : "غير مستعملة"}</Fact>
              <Fact label="دفعة معلّقة">
                {subscription.pending_payment ? formatDate(subscription.pending_payment.created_at) : "لا يوجد"}
              </Fact>
            </dl>
          </div>

          <div className="border-t border-divider px-5 pt-4 pb-1">
            <h3 className="mb-3 text-[13px] text-fg-muted">سجل الفترات (الأحدث أولاً)</h3>
            {periods.length === 0 ? (
              <p className="pb-4 text-sm text-fg-muted">لا توجد فترات.</p>
            ) : (
              <Timeline>
                {periods.map((period) => (
                  <TimelineItem
                    key={period.id}
                    marker={
                      <span
                        className={cn(
                          "mt-1 size-3 shrink-0 rounded-full ring-4",
                          period.type === "trial" ? "bg-info ring-info-soft" : "bg-success ring-success-soft",
                        )}
                      />
                    }
                  >
                    <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-4">
                      <span className="font-bold text-fg">
                        {periodTypeLabels[period.type]} · {period.package.name}
                        {period.duration_months !== null && (
                          <span className="font-normal text-fg-muted"> · {formatDuration(period.duration_months)}</span>
                        )}
                      </span>
                      <span className="flex flex-col text-[13px] text-fg-muted sm:items-end">
                        <span>
                          {formatDate(period.starts_at)} ← {formatDate(period.ends_at)}
                        </span>
                        {period.grace_ends_at && <span>مهلة السماح حتى {formatDate(period.grace_ends_at)}</span>}
                      </span>
                    </div>
                  </TimelineItem>
                ))}
              </Timeline>
            )}
          </div>
        </>
      )}
    </Card>
  );
}
