"use client";

import { useState } from "react";
import { Receipt } from "@phosphor-icons/react/ssr";
import { Button, ByWidth, ChipGroup, EmptyState, FilterChip, FilterPill, ListView, Tabs } from "@/components/ui";
import { PaymentCards, PaymentCardsSkeleton } from "@/features/payments/components/PaymentCards";
import { PaymentsTable, PaymentsTableSkeleton } from "@/features/payments/components/PaymentsTable";
import { methodLabels } from "@/features/payments/labels";
import { merchantRef } from "@/lib/format";
import { isBackwards, periodRange, type HistoryMethod, type HistoryStatus } from "../filters";
import { usePaymentHistory } from "../hooks";
import { PaymentDetailsDialog } from "./PaymentDetailsDialog";
import { PeriodPicker } from "./PeriodPicker";
import type { ViewProps } from "./ReportView";

const statusTabs: { value: HistoryStatus; label: string }[] = [
  { value: "", label: "الكل" },
  { value: "PENDING", label: "بانتظار المراجعة" },
  { value: "APPROVED", label: "مقبولة" },
  { value: "REJECTED", label: "مرفوضة" },
];

const methodChips: { value: HistoryMethod; label: string }[] = [
  { value: "", label: "كل الطرق" },
  { value: "sham_cash", label: methodLabels.sham_cash },
  { value: "haram", label: methodLabels.haram },
];

type HistoryViewProps = ViewProps & { onOpenMerchant?: (merchantId: number) => void };

/** Every payment, any state, with the queue's filters and the merchant filter. Read only. */
export function HistoryView({ filters, onChange, onOpenMerchant }: HistoryViewProps) {
  const backwards = isBackwards(filters.period);
  const query = usePaymentHistory(
    { ...periodRange(filters.period), status: filters.status, method: filters.method, merchantId: filters.merchantId },
    !backwards,
  );
  const payments = query.data?.items ?? [];
  const [openId, setOpenId] = useState<number | null>(null);
  // Looked up in the list on every render, so a refetch (a fresh proof link) reaches the open dialog
  const open = payments.find((payment) => payment.id === openId);

  const merchantName =
    filters.merchantId !== null
      ? (payments.find((payment) => payment.merchant?.id === filters.merchantId)?.merchant?.business_name ??
        merchantRef(filters.merchantId))
      : null;
  const filtered =
    filters.status !== "" || filters.method !== "" || filters.merchantId !== null || filters.period.preset !== "all";
  const clear = () =>
    onChange({ ...filters, period: { preset: "all", from: "", to: "" }, status: "", method: "", merchantId: null });

  return (
    <>
      <Tabs
        label="حالة الدفعات"
        value={filters.status}
        onValueChange={(status) => onChange({ ...filters, status })}
        items={statusTabs}
      />
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <ChipGroup label="طريقة الدفع">
            {methodChips.map((chip) => (
              <FilterChip
                key={chip.value || "all"}
                active={filters.method === chip.value}
                onClick={() => onChange({ ...filters, method: chip.value })}
              >
                {chip.label}
              </FilterChip>
            ))}
          </ChipGroup>
          {merchantName && (
            <FilterPill removeLabel="إزالة فلتر التاجر" onRemove={() => onChange({ ...filters, merchantId: null })}>
              دفعات {merchantName}
            </FilterPill>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <PeriodPicker
            view="payments"
            value={filters.period}
            onChange={(period) => onChange({ ...filters, period })}
          />
          <p className="text-sm text-fg-muted">الأحدث أولاً. الفترة حسب يوم إرسال الدفعة، بتوقيت دمشق.</p>
        </div>
      </div>
      {!backwards && (
        <ListView
          query={query}
          items={payments}
          skeleton={<ByWidth cards={<PaymentCardsSkeleton />} table={<PaymentsTableSkeleton queue={false} />} />}
          empty={
            <EmptyState
              icon={<Receipt />}
              title={filtered ? "لا توجد دفعات بهذه الفلاتر" : "لا توجد دفعات بعد"}
              description={
                filtered ? "غيّر الفلاتر أو امسحها لترى كل الدفعات." : "تظهر هنا كل دفعات التجار بكل حالاتها."
              }
              action={
                filtered && (
                  <Button variant="secondary" size="sm" onClick={clear}>
                    مسح الفلاتر
                  </Button>
                )
              }
            />
          }
        >
          <ByWidth
            cards={<PaymentCards payments={payments} queue={false} onOpen={(payment) => setOpenId(payment.id)} />}
            table={<PaymentsTable payments={payments} queue={false} onOpen={(payment) => setOpenId(payment.id)} />}
          />
        </ListView>
      )}
      {open && (
        <PaymentDetailsDialog
          payment={open}
          refreshing={query.isRefetching}
          onRefresh={async () => {
            const { data } = await query.refetch();
            return data?.items.find((payment) => payment.id === openId);
          }}
          onOpenMerchant={onOpenMerchant}
          onClose={() => setOpenId(null)}
        />
      )}
    </>
  );
}
