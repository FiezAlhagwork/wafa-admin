"use client";

import { Tabs } from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import { useUrlFilters } from "@/lib/hooks/useUrlState";
import { HistoryView } from "../components/HistoryView";
import { ReportView } from "../components/ReportView";
import { defaultPreset, filtersToSearch, parseFilters, type FinanceView } from "../filters";

const views: { value: FinanceView; label: string }[] = [
  { value: "report", label: "التقرير" },
  { value: "payments", label: "سجل الدفعات" },
];

type FinanceScreenProps = {
  /** Shows a merchant in place of their page (the dev preview, which has no pages). */
  onOpenMerchant?: (merchantId: number) => void;
};

/**
 * Income and the full payments history, for those with `view-financials`. Read only. Everything the screen shows is
 * in the URL (the view, the period, the history's filters), so a view can be saved and shared.
 */
export function FinanceScreen({ onOpenMerchant }: FinanceScreenProps) {
  const [filters, change] = useUrlFilters(parseFilters, filtersToSearch);

  // Each view starts clean: the two count different days (approval vs upload), so a period is not carried over
  const changeView = (view: FinanceView) =>
    change({
      view,
      period: { preset: defaultPreset[view], from: "", to: "" },
      status: "",
      method: "",
      merchantId: null,
    });

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="المالية" description="الدخل من الاشتراكات، وسجل كل الدفعات. للاطلاع فقط." />
      <Tabs label="عرض المالية" value={filters.view} onValueChange={changeView} items={views} />
      {filters.view === "report" ? (
        <ReportView filters={filters} onChange={change} />
      ) : (
        <HistoryView filters={filters} onChange={change} onOpenMerchant={onOpenMerchant} />
      )}
    </div>
  );
}
