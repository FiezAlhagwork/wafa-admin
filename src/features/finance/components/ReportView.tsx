"use client";

import type { ReactNode } from "react";
import { ChartLineUp } from "@phosphor-icons/react/ssr";
import { Card, EmptyState, QueryError } from "@/components/ui";
import { isBackwards, periodRange, type FinanceFilters } from "../filters";
import { useRevenueReport } from "../hooks";
import { PeriodPicker } from "./PeriodPicker";
import { MonthlyChart, ReportBreakdowns, ReportSkeleton, RevenueHeadline } from "./ReportParts";

/** What both views get: the filters from the URL, and how to change them. */
export type ViewProps = { filters: FinanceFilters; onChange: (next: FinanceFilters) => void };

/** Income in a period: the headline, the months, and the breakdowns. */
export function ReportView({ filters, onChange }: ViewProps) {
  const backwards = isBackwards(filters.period);
  const query = useRevenueReport(periodRange(filters.period), !backwards);
  const report = query.data;

  let body: ReactNode;
  if (backwards) {
    body = null;
  } else if (query.isPending) {
    body = (
      <>
        <RevenueHeadline report={undefined} />
        <ReportSkeleton />
      </>
    );
  } else if (query.isError && !report) {
    body = <QueryError query={query} />;
  } else if (report) {
    body = (
      <>
        <RevenueHeadline report={report} />
        {report.totals.count === 0 ? (
          <Card>
            <EmptyState
              icon={<ChartLineUp />}
              title="لا توجد دفعات مقبولة في هذه الفترة"
              description="جرّب فترة أطول، أو راجع طابور الدفعات."
            />
          </Card>
        ) : (
          <>
            <MonthlyChart report={report} />
            <ReportBreakdowns report={report} />
          </>
        )}
      </>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <PeriodPicker view="report" value={filters.period} onChange={(period) => onChange({ ...filters, period })} />
        <p className="text-sm text-fg-muted">الدفعات المقبولة حسب يوم قبولها، بتوقيت دمشق.</p>
      </div>
      {body}
    </>
  );
}
