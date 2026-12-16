import { ChartPieSlice } from "@phosphor-icons/react/ssr";
import { Card, CardHeader, Skeleton, statusLabel, type Status } from "@/components/ui";
import type { AdminOverview } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";

// Same order as the merchant lifecycle. The bar color follows the StatusBadge tone of each status.
const merchantStatuses: { status: Status; bar: string }[] = [
  { status: "TRIAL", bar: "bg-info" },
  { status: "ACTIVE", bar: "bg-success" },
  { status: "GRACE", bar: "bg-warning" },
  { status: "EXPIRED", bar: "bg-neutral-400" },
  { status: "SUSPENDED", bar: "bg-danger" },
  { status: "PENDING_DELETION", bar: "bg-danger/60" },
  { status: "DELETED", bar: "bg-danger/30" },
];

// Registering merchants have no status yet: the lightest piece, so the bar always adds up to the total.
const REGISTERING_BAR = "bg-neutral-200";

/** How many merchants are in each state: one bar and one tile per state. */
export function MerchantsByStatus({ data }: { data: AdminOverview["merchants"] | undefined }) {
  const total = data?.total ?? 0;
  const percent = (count: number) => (total === 0 ? 0 : Math.round((count * 100) / total));

  // One list drives both the bar and the tiles, so each colored square matches its piece of the bar.
  // Registering merchants have no status (they are not in `by_status`) but they are part of the total.
  const segments: { key: string; status: Status | null; bar: string; count: number }[] = [
    ...merchantStatuses.map(({ status, bar }) => ({ key: status, status, bar, count: data?.by_status[status] ?? 0 })),
    { key: "registering", status: null, bar: REGISTERING_BAR, count: data?.registering ?? 0 },
  ];

  return (
    <Card>
      <CardHeader
        icon={<ChartPieSlice />}
        title="التجار حسب الحالة"
        description={data ? `${formatNumber(total)} تاجر مسجّل` : <Skeleton className="h-3.5 w-24" />}
      />
      <div className="flex flex-col gap-5 p-5">
        {/* Distribution: a picture of the tiles below it, so it is hidden from screen readers. Hover shows each piece. */}
        <div aria-hidden className="flex h-3.5 gap-1 overflow-hidden rounded-full bg-neutral-100">
          {data &&
            total > 0 &&
            segments.map(({ key, status, bar, count }) =>
              count > 0 ? (
                <span
                  key={key}
                  title={`${statusLabel(status)}: ${formatNumber(count)} · ${percent(count)}%`}
                  className={bar}
                  style={{ width: `${(count * 100) / total}%` }}
                />
              ) : null,
            )}
        </div>

        {/* One tile per status: its name, its count and its share sit together, so no number can be read as its neighbor's */}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {segments.map(({ key, status, bar, count }) => (
            <li key={key} className="flex min-w-0 flex-col gap-2 rounded-xl bg-neutral-50 p-3.5">
              <span className="flex min-w-0 items-center gap-2">
                <span aria-hidden className={cn("size-2.5 shrink-0 rounded-[3px]", bar)} />
                <span className={cn("truncate text-sm font-medium", count === 0 ? "text-fg-muted" : "text-fg")}>
                  {statusLabel(status)}
                </span>
              </span>
              {data ? (
                <span className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
                  <span className={cn("text-2xl leading-none font-black", count === 0 ? "text-fg-muted" : "text-fg")}>
                    {formatNumber(count)}
                  </span>
                  <span className="text-xs text-fg-muted">{percent(count)}% من الإجمالي</span>
                </span>
              ) : (
                <Skeleton className="h-6 w-16" />
              )}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
