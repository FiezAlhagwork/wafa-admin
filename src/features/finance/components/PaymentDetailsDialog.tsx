"use client";

import { ListChecks, Storefront } from "@phosphor-icons/react/ssr";
import { ButtonLink, Dialog, StatusBadge } from "@/components/ui";
import { PaymentDetailsBody } from "@/features/payments/components/PaymentDetailParts";
import type { AdminPayment } from "@/lib/api/types";
import { usePermission } from "@/lib/auth/can";
import { UNKNOWN_MERCHANT } from "@/lib/format";

type PaymentDetailsDialogProps = {
  /** The row from the history, kept current by the screen (a refetched list brings a fresh `proof_url`). */
  payment: AdminPayment;
  /** Re-fetches the history: the proof link is signed and lasts 30 minutes. */
  refreshing: boolean;
  onRefresh: () => Promise<AdminPayment | undefined>;
  /** Shows the merchant in place of their page (the dev preview, which has no pages). */
  onOpenMerchant?: (merchantId: number) => void;
  onClose: () => void;
};

/**
 * One payment of the history, read only: nothing is approved or rejected here (that is the review queue's job, and a
 * Super Admin may not do it at all). Mounted only while open.
 */
export function PaymentDetailsDialog({
  payment,
  refreshing,
  onRefresh,
  onOpenMerchant,
  onClose,
}: PaymentDetailsDialogProps) {
  const canReview = usePermission("review-payments");
  const canOpenMerchant = usePermission("view-merchants-and-customers");
  const merchantId = payment.merchant?.id;
  const showQueue = payment.status === "PENDING" && canReview;
  const showMerchant = canOpenMerchant && merchantId !== undefined;

  return (
    <Dialog
      open
      sheet
      onOpenChange={(open) => !open && onClose()}
      size="xl"
      title={
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          الدفعة #{payment.id}
          <StatusBadge status={payment.status} />
        </span>
      }
      description={payment.merchant?.business_name ?? UNKNOWN_MERCHANT}
      footer={
        showQueue || showMerchant ? (
          <>
            {showMerchant && (
              <ButtonLink
                variant="secondary"
                className="max-sm:flex-1"
                icon={<Storefront className="size-4" />}
                href={`/admin/merchants/${merchantId}`}
                onNavigate={onOpenMerchant && (() => onOpenMerchant(merchantId))}
              >
                صفحة التاجر
              </ButtonLink>
            )}
            {showQueue && (
              <ButtonLink className="max-sm:flex-1" icon={<ListChecks className="size-4" />} href="/admin/payments">
                افتح في طابور المراجعة
              </ButtonLink>
            )}
          </>
        ) : undefined
      }
    >
      <PaymentDetailsBody
        payment={payment}
        amountLabel="المبلغ"
        proof={{
          key: payment.proof_url,
          url: payment.proof_url,
          loading: false,
          refreshing,
          onRefresh: () => void onRefresh(),
          fetchFreshUrl: async () => (await onRefresh())?.proof_url ?? null,
        }}
      />
    </Dialog>
  );
}
