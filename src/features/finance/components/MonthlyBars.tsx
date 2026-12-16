"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import type { RevenueReport } from "@/lib/api/types";
import { formatMonth, formatSyp, formatUsd } from "@/lib/format";
import { paymentCount } from "../labels";

export type ChartRow = RevenueReport["by_month"][number] & { label: string; bar: number };

/**
 * The bars themselves. Recharts is the heaviest library in the dashboard and only the report draws it, so this file is
 * loaded on its own when the report shows (`next/dynamic` in ReportParts), not with every page.
 */
export default function MonthlyBars({ rows }: { rows: ChartRow[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={rows} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
        <CartesianGrid vertical={false} stroke="var(--color-divider)" />
        <XAxis
          dataKey="label"
          reversed
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
          tick={{ fill: "var(--color-fg-muted)", fontSize: 12 }}
        />
        <Tooltip cursor={{ fill: "var(--color-brand-soft)" }} content={MonthTooltip} isAnimationActive={false} />
        <Bar dataKey="bar" fill="var(--color-brand)" radius={[6, 6, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// Only what is read here is typed: Recharts passes much more
function MonthTooltip({ active, payload }: { active?: boolean; payload?: readonly { payload?: unknown }[] }) {
  const row = payload?.[0]?.payload as ChartRow | undefined;
  if (!active || !row) return null;
  return (
    <div
      dir="rtl"
      className="flex flex-col gap-0.5 rounded-xl border border-ink/6 bg-surface px-3 py-2 text-sm shadow-card"
    >
      <span className="font-bold text-fg">{formatMonth(row.month)}</span>
      <span className="font-medium text-fg tabular-nums">{formatSyp(row.amount_syp)}</span>
      <span className="text-xs text-fg-muted tabular-nums">
        {formatUsd(row.price_usd)} · {paymentCount(row.count)}
      </span>
    </div>
  );
}
