"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { CheckCircle, Receipt } from "@phosphor-icons/react/ssr";
import { Button, ByWidth, EmptyState, ListView } from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import type { AdminPayment, PaymentStatus } from "@/lib/api/types";
import { useUrlFilters } from "@/lib/hooks/useUrlState";
import { PaymentCards, PaymentCardsSkeleton } from "../components/PaymentCards";
import { PaymentFilters } from "../components/PaymentFilters";
import { PaymentsTable, PaymentsTableSkeleton } from "../components/PaymentsTable";
import { emptyFilters, filtersToSearch, hasFilters, parseFilters, toQuery } from "../filters";
import { usePayments } from "../hooks";

const PaymentReviewDialog = dynamic(() => import("../components/PaymentReviewDialog").then((m) => m.PaymentReviewDialog));

const emptyStates: Record<PaymentStatus, { title: string; description: string }> = {
  PENDING: { title: "لا توجد دفعات بانتظار المراجعة", description: "الطابور فارغ: كل الدفعات تمّ البتّ فيها." },
  APPROVED: { title: "لا توجد دفعات مقبولة بعد", description: "ستظهر هنا الدفعات التي تتم الموافقة عليها." },
  REJECTED: { title: "لا توجد دفعات مرفوضة", description: "ستظهر هنا الدفعات التي يتم رفضها مع السبب." },
};

/**
 * The payment review queue. The status tab, the search and the flags live in the URL, so a view can be saved and
 * shared (the home page links straight to the overdue and duplicate-reference payments).
 */
export function PaymentsScreen() {
  const [filters, changeFilters] = useUrlFilters(parseFilters, filtersToSearch);
  const status = filters.status;
  const filtered = hasFilters(filters);

  const [reviewing, setReviewing] = useState<AdminPayment | null>(null);
  const query = usePayments(toQuery(filters));
  const payments = query.data?.items ?? [];

  const queue = status === "PENDING";

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="الدفعات"
        description={queue ? "الأقدم أولاً. طابق وصول المبلغ إلى الحساب قبل القبول." : "الأحدث أولاً."}
      />
      <PaymentFilters filters={filters} onChange={changeFilters} />
      <ListView
        query={query}
        items={payments}
        skeleton={<ByWidth cards={<PaymentCardsSkeleton />} table={<PaymentsTableSkeleton queue={queue} />} />}
        empty={
          filtered ? (
            <EmptyState
              icon={<Receipt />}
              title="لا توجد دفعات بهذا البحث"
              description="غيّر البحث أو الفلاتر، أو امسحها لترى كل الدفعات."
              action={
                <Button variant="secondary" size="sm" onClick={() => changeFilters({ ...emptyFilters, status })}>
                  مسح البحث والفلاتر
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={queue ? <CheckCircle /> : <Receipt />}
              title={emptyStates[status].title}
              description={emptyStates[status].description}
            />
          )
        }
      >
        <ByWidth
          cards={<PaymentCards payments={payments} queue={queue} onOpen={setReviewing} />}
          table={<PaymentsTable payments={payments} queue={queue} onOpen={setReviewing} />}
        />
      </ListView>
      <PaymentReviewDialog payment={reviewing} onClose={() => setReviewing(null)} />
    </div>
  );
}
