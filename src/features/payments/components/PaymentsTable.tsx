"use client";

import { ClickableRow, DataTable, DataTableSkeleton, RowOpenButton, TableCell, type Column } from "@/components/ui";
import type { AdminPayment } from "@/lib/api/types";
import { formatDuration } from "../labels";
import { PaymentAmount, PaymentBadges, PaymentMerchant, PaymentMethod, PaymentSentAt } from "./PaymentParts";

// The table is for large screens only (below `lg` the screen shows cards): six compact columns that fit beside an
// open sidebar without scrolling sideways. Cells may wrap; the email truncates.
const cell = "px-3";
const columns = (queue: boolean): Column[] => [
  { label: "التاجر" },
  { label: "الباقة" },
  { label: "المبلغ" },
  { label: "الطريقة · الإرسال" },
  { label: queue ? "تنبيهات" : "الحالة" },
  { label: "فتح", srOnly: true },
];

export function PaymentsTableSkeleton({ queue }: { queue: boolean }) {
  return <DataTableSkeleton columns={columns(queue)} cellClassName={cell} />;
}

type PaymentsTableProps = {
  payments: AdminPayment[];
  /** The review queue shows the alerts; anywhere else, the outcome. */
  queue: boolean;
  onOpen: (payment: AdminPayment) => void;
};

export function PaymentsTable({ payments, queue, onOpen }: PaymentsTableProps) {
  return (
    <DataTable columns={columns(queue)} cellClassName={cell}>
      {payments.map((payment) => (
        <ClickableRow key={payment.id}>
          <TableCell className={cell}>
            <PaymentMerchant payment={payment} className="max-w-60" />
          </TableCell>

          <TableCell className={cell}>
            <div className="flex flex-col">
              <span>{payment.package.name}</span>
              <span className="text-xs text-fg-muted">{formatDuration(payment.duration_months)}</span>
            </div>
          </TableCell>

          <TableCell className={cell}>
            <PaymentAmount payment={payment} />
          </TableCell>

          <TableCell className={cell}>
            {/* Two blocks, both aligned to the start: how it was paid, then when it was sent */}
            <div className="flex min-w-0 flex-col gap-2">
              <PaymentMethod payment={payment} />
              <PaymentSentAt payment={payment} className="border-t border-divider pt-2" />
            </div>
          </TableCell>

          <TableCell className={cell}>
            <PaymentBadges payment={payment} queue={queue} empty={<span className="text-fg-muted">—</span>} />
          </TableCell>

          <TableCell className={`${cell} w-10 text-end`}>
            <RowOpenButton
              label={`${queue ? "مراجعة" : "عرض"} الدفعة #${payment.id}`}
              onClick={() => onOpen(payment)}
            />
          </TableCell>
        </ClickableRow>
      ))}
    </DataTable>
  );
}
