"use client";

import { CopySimple } from "@phosphor-icons/react/ssr";
import { Avatar, Button, IconTile, Skeleton, StatusBadge } from "@/components/ui";
import type { AdminPayment } from "@/lib/api/types";
import { formatDate, formatSyp, formatUsd, UNKNOWN_MERCHANT } from "@/lib/format";
import { useSameReference } from "../hooks";
import { formatDuration } from "../labels";

/**
 * For a payment flagged `duplicate_reference`: the other payments with the same reference (any status, from the
 * server's `?reference=`), so the reviewer can tell an honest repeat from a reused receipt before deciding.
 */
export function SameReferencePayments({ payment }: { payment: AdminPayment }) {
  const query = useSameReference(payment.reference, payment.duplicate_reference);
  if (!payment.duplicate_reference || !payment.reference) return null;

  const others = query.data?.items.filter((item) => item.id !== payment.id) ?? [];

  return (
    <section aria-labelledby="same-reference-title" className="flex flex-col gap-3 rounded-lg border border-warning/30 p-3">
      <h3 id="same-reference-title" className="flex items-center gap-2 text-sm font-bold text-fg">
        <IconTile tone="warning" size="sm" icon={<CopySimple />} />
        دفعات أخرى بنفس رقم المرجع
      </h3>

      {query.isPending ? (
        <div aria-hidden className="flex flex-col gap-2">
          <Skeleton className="h-12 w-full rounded-lg" />
        </div>
      ) : query.isError ? (
        <div className="flex items-center justify-between gap-3 text-sm text-fg-muted">
          تعذّر جلب الدفعات الأخرى.
          <Button variant="secondary" size="sm" loading={query.isFetching} onClick={() => void query.refetch()}>
            إعادة المحاولة
          </Button>
        </div>
      ) : others.length === 0 ? (
        <p className="text-sm text-fg-muted">لم تعد هناك دفعة أخرى بهذا المرجع.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-divider">
          {others.map((item) => (
            <li key={item.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <Avatar
                name={item.merchant?.business_name ?? "?"}
                seed={item.merchant?.id ?? item.id}
                size="sm"
              />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-bold text-fg">
                  {item.merchant?.business_name ?? UNKNOWN_MERCHANT}
                  {item.merchant?.id === payment.merchant?.id && <span className="ms-2 text-xs font-medium text-fg-muted">(نفس التاجر)</span>}
                </span>
                <span className="text-xs tabular-nums text-fg-muted">
                  #{item.id} · {formatDate(item.created_at)} · {item.package.name} {formatDuration(item.duration_months)} ·{" "}
                  {formatSyp(item.amount_syp)} ({formatUsd(item.price_usd)})
                </span>
              </div>
              <StatusBadge status={item.status} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
