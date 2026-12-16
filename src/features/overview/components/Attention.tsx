"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { BellRinging, ClockCountdown, CopySimple, Trash, UserMinus } from "@phosphor-icons/react/ssr";
import { Card, CardHeader, IconTile, Skeleton, type IconTone } from "@/components/ui";
import type { AdminOverview } from "@/lib/api/types";
import { usePermission } from "@/lib/auth/can";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";

/**
 * Warning only when there is something to do; a zero is a quiet gray row. A row with a filtered list behind it opens
 * that list, for a role that can see it (the server filters it to the same count).
 */
export function Attention({ data }: { data: AdminOverview["alerts"] | undefined }) {
  const canReview = usePermission("review-payments");
  const canDelete = usePermission("execute-deletion-requests");
  const rows: {
    label: string;
    hint?: string;
    icon: ReactNode;
    tone: IconTone;
    count: number | undefined;
    href?: string;
  }[] = [
    {
      label: "دفعات متأخرة",
      icon: <ClockCountdown />,
      tone: "warning",
      count: data?.payments_overdue,
      href: canReview ? "/admin/payments?overdue=1" : undefined,
    },
    {
      label: "دفعات برقم مرجع مكرر",
      icon: <CopySimple />,
      tone: "warning",
      count: data?.payments_duplicate_reference,
      href: canReview ? "/admin/payments?duplicate_reference=1" : undefined,
    },
    {
      label: "طلبات حذف جديدة",
      hint: "آخر 7 أيام",
      icon: <UserMinus />,
      tone: "danger",
      count: data?.deletion_requests_new,
      href: canDelete ? "/admin/deletion-requests?new=1" : undefined,
    },
    {
      label: "تجار بانتظار الحذف",
      icon: <Trash />,
      tone: "danger",
      count: data?.merchants_pending_deletion,
      href: canDelete ? "/admin/deletion-requests?status=pending&type=merchant" : undefined,
    },
  ];

  return (
    <Card className="overflow-hidden">
      <CardHeader icon={<BellRinging />} iconTone="amber" title="تحتاج انتباهك" />
      <ul className="grid sm:grid-cols-2">
        {rows.map(({ label, hint, icon, tone, count, href }) => (
          <li
            key={label}
            className={cn(
              "relative flex items-center gap-3 border-b border-divider px-5 py-4 last:border-b-0 sm:odd:border-e sm:nth-last-[-n+2]:border-b-0",
              href && count ? "transition-colors hover:bg-neutral-50 has-focus-visible:bg-neutral-50" : undefined,
            )}
          >
            {/* Stretched over the row: the whole row opens the filtered list (only when there is something in it) */}
            {href && !!count && (
              <Link
                href={href}
                aria-label={`${label}: ${formatNumber(count)}`}
                className="absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset"
              />
            )}
            <IconTile icon={icon} tone={count ? tone : "neutral"} size="sm" />
            <span className={cn("min-w-0 flex-1", count ? "text-fg" : "text-fg-muted")}>
              <span className="block truncate text-sm font-medium">{label}</span>
              {hint && <span className="text-xs text-fg-muted">{hint}</span>}
            </span>
            {count === undefined ? (
              <Skeleton className="h-6 w-8" />
            ) : (
              <span className={cn("text-2xl font-black tabular-nums", count ? "text-warning" : "text-fg-muted")}>
                {formatNumber(count)}
              </span>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
