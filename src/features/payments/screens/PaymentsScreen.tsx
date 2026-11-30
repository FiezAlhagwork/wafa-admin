"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CheckCircle, Receipt } from "@phosphor-icons/react";
import { Button, ByWidth, Card, EmptyState, ErrorState, LoadMore } from "@/components/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import { getErrorMessage } from "@/lib/api/errors";
import type { AdminPayment, PaymentStatus } from "@/lib/api/types";
import { PaymentCards, PaymentCardsSkeleton } from "../components/PaymentCards";
import { PaymentFilters } from "../components/PaymentFilters";
import { PaymentReviewDialog } from "../components/PaymentReviewDialog";
import { PaymentsTable, PaymentsTableSkeleton } from "../components/PaymentsTable";
import { emptyFilters, filtersToSearch, hasFilters, parseFilters, toQuery, type PaymentFilters as Filters } from "../filters";
import { usePayments } from "../hooks";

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
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const filters = parseFilters(searchParams);
  const status = filters.status;
  const filtered = hasFilters(filters);

  const [reviewing, setReviewing] = useState<AdminPayment | null>(null);
  const query = usePayments(toQuery(filters));
  const payments = query.data?.pages.flatMap((page) => page.payments) ?? [];

  const changeFilters = (next: Filters) => router.replace(`${pathname}${filtersToSearch(next)}`, { scroll: false });

  let body;
  if (query.isPending) {
    body = <ByWidth cards={<PaymentCardsSkeleton />} table={<PaymentsTableSkeleton queue={status === "PENDING"} />} />;
  } else if (query.isError && !query.data) {
    body = (
      <Card>
        <ErrorState
          description={getErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
      </Card>
    );
  } else if (payments.length === 0) {
    body = (
      <Card>
        {filtered ? (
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
            icon={status === "PENDING" ? <CheckCircle /> : <Receipt />}
            title={emptyStates[status].title}
            description={emptyStates[status].description}
          />
        )}
      </Card>
    );
  } else {
    body = (
      <>
        <ByWidth
          cards={<PaymentCards payments={payments} queue={status === "PENDING"} onOpen={setReviewing} />}
          table={<PaymentsTable payments={payments} queue={status === "PENDING"} onOpen={setReviewing} />}
        />
        <LoadMore
          hasNextPage={query.hasNextPage}
          loading={query.isFetchingNextPage}
          onLoadMore={() => void query.fetchNextPage()}
          failed={query.isFetchNextPageError}
        />
      </>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="الدفعات"
        description={status === "PENDING" ? "الأقدم أولاً. طابق وصول المبلغ إلى الحساب قبل القبول." : "الأحدث أولاً."}
      />
      <PaymentFilters filters={filters} onChange={changeFilters} />
      {body}
      <PaymentReviewDialog payment={reviewing} onClose={() => setReviewing(null)} />
    </div>
  );
}
