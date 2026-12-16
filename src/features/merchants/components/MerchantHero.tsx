import type { ReactNode } from "react";
import { Calendar, MapPin, Storefront, User, WarningCircle } from "@phosphor-icons/react/ssr";
import { Avatar, Button, DetailHero, MetaPill, StatusBadge } from "@/components/ui";
import type { AdminMerchantDetail } from "@/lib/api/types";
import { formatDate, formatNumber, formatRelativeDays } from "@/lib/format";
import { registrationStepLabels } from "../labels";

type MerchantProps = { merchant: AdminMerchantDetail };

/** Logo, name, state, the facts and the headline numbers: the top of the page. The cover lives on the identity card. */
export function MerchantHero({ merchant, actions }: MerchantProps & { actions?: ReactNode }) {
  const { stats } = merchant;
  const figures: { label: string; value: number; hint?: string }[] = [
    { label: "الزبائن", value: stats.customers_total },
    { label: "الأختام", value: stats.stamps_total, hint: `${formatNumber(stats.stamps_via_phone_total)} برقم الهاتف` },
    { label: "هدايا جاهزة", value: stats.rewards_ready, hint: "لم تُسلَّم بعد" },
    { label: "هدايا مُسلَّمة", value: stats.rewards_redeemed_total },
    { label: "الحملات", value: stats.campaigns_total },
  ];

  return (
    <DetailHero
      accent="brand"
      avatar={
        <Avatar
          name={merchant.business_name}
          src={merchant.logo_url}
          seed={merchant.id}
          size="xl"
          className="shadow-card ring-1 ring-ink/6 max-sm:size-16 max-sm:rounded-2xl max-sm:text-2xl"
        />
      }
      title={merchant.business_name}
      badges={
        <>
          <StatusBadge status={merchant.status} />
          {merchant.status === null && (
            <span className="text-[13px] text-fg-muted">{registrationStepLabels[merchant.registration_step]}</span>
          )}
        </>
      }
      meta={
        <>
          <MetaPill icon={<Storefront />}>{merchant.business_type.name}</MetaPill>
          <MetaPill icon={<MapPin />}>{merchant.governorate.name}</MetaPill>
          <MetaPill icon={<User />}>{merchant.owner_name ?? "—"}</MetaPill>
          <MetaPill icon={<Calendar />}>مسجّل منذ {formatDate(merchant.registered_at)}</MetaPill>
        </>
      }
      actions={actions}
    >
      <dl className="grid grid-cols-2 border-t border-divider sm:grid-cols-3 lg:grid-cols-5">
        {figures.map(({ label, value, hint }) => (
          <div
            key={label}
            className="flex flex-col gap-1 border-divider px-5 py-4 not-last:border-b sm:border-e sm:px-6 lg:border-b-0 lg:last:border-e-0"
          >
            <dt className="text-[13px] text-fg-muted">{label}</dt>
            <dd className="text-[26px] leading-tight font-black text-fg tabular-nums">{formatNumber(value)}</dd>
            {hint && <dd className="text-xs text-fg-muted">{hint}</dd>}
          </div>
        ))}
      </dl>
    </DetailHero>
  );
}

function Alert({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div
      role="status"
      className="flex flex-wrap items-start gap-3 rounded-2xl border border-danger/25 bg-danger-soft p-4 text-danger"
    >
      <WarningCircle aria-hidden weight="fill" className="mt-0.5 size-5.5 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="font-bold">{title}</p>
        <div className="text-sm text-fg">{children}</div>
      </div>
      {action && <div className="ms-auto shrink-0">{action}</div>}
    </div>
  );
}

/** A suspended merchant and a pending deletion: the two states that change what anyone should do next. */
export function MerchantAlerts({ merchant, onCancelDeletion }: MerchantProps & { onCancelDeletion?: () => void }) {
  const { suspended_at, suspension_reason, deletion, stats } = merchant;
  if (!suspended_at && !deletion) return null;

  return (
    <div className="flex flex-col gap-3">
      {suspended_at && (
        <Alert title="التاجر موقوف">
          منذ {formatDate(suspended_at)}.{suspension_reason ? ` السبب: ${suspension_reason}` : ""}
        </Alert>
      )}
      {deletion && (
        <Alert
          title="طلب حذف بانتظار التنفيذ"
          action={
            onCancelDeletion && (
              <Button variant="secondary" size="sm" onClick={onCancelDeletion}>
                إلغاء الحذف
              </Button>
            )
          }
        >
          طُلب في {formatDate(deletion.requested_at)}، ويُنفَّذ {formatRelativeDays(deletion.executes_at)} (
          {formatDate(deletion.executes_at)}). الهدايا الجاهزة غير المُسلَّمة: {formatNumber(stats.rewards_ready)}.
        </Alert>
      )}
    </div>
  );
}
