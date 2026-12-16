"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { financeKeys } from "@/features/finance/keys";
import { merchantsKeys } from "@/features/merchants/keys";
import { overviewKeys } from "@/features/overview/keys";
import type { AdminPayment, ListPaymentsQuery } from "@/lib/api/types";
import { useInfiniteList } from "@/lib/hooks/useInfiniteList";
import { useInvalidate } from "@/lib/hooks/useInvalidate";
import { paymentsKeys } from "./keys";
import { approvePayment, getPayment, listPayments, rejectPayment } from "./services";

export function usePayments(query: ListPaymentsQuery) {
  return useInfiniteList({
    queryKey: paymentsKeys.list(query),
    queryFn: (cursor) => listPayments(query, { cursor }),
  });
}

/** The first few of the queue, oldest first, asked from the server with `limit` (nothing is cut in the browser). */
export function usePendingPreview(limit: number) {
  return useQuery({
    queryKey: paymentsKeys.preview(limit),
    queryFn: () => listPayments({ status: "PENDING" }, { limit }),
  });
}

/**
 * The payments sharing a reference, any status, newest first (`?reference=`). Asked only for a payment flagged
 * `duplicate_reference`; the first page is enough to compare (a reference is rarely used more than twice).
 */
export function useSameReference(reference: string | null, enabled: boolean) {
  return useQuery({
    queryKey: paymentsKeys.sameReference(reference ?? ""),
    queryFn: () => listPayments({ reference: reference ?? "" }),
    enabled: enabled && !!reference,
  });
}

/**
 * One payment, always re-fetched when the review dialog opens: `proof_url` is signed and valid for 30 minutes,
 * so a cached one may have expired. `placeholder` (the row from the list) shows the facts while it loads.
 */
export function usePayment(id: number, placeholder?: AdminPayment) {
  return useQuery({
    queryKey: paymentsKeys.detail(id),
    queryFn: () => getPayment(id),
    staleTime: 0,
    refetchOnMount: "always",
    placeholderData: placeholder,
  });
}

/**
 * After approving or rejecting: every payments list and detail, the finance report and history (both count it),
 * the merchants (an approval makes the merchant ACTIVE
 * with a new paid period, and the merchant page lists its payments), and the home page (its alerts and counts change).
 * Also runs after a failure on purpose: PAYMENT_NOT_PENDING means someone else decided first, so we refetch the item.
 */
const useRefreshAfterReview = () =>
  useInvalidate(paymentsKeys.all, financeKeys.all, merchantsKeys.all, overviewKeys.all);

export function useApprovePayment() {
  const refresh = useRefreshAfterReview();
  return useMutation({ mutationFn: approvePayment, onSettled: refresh });
}

export function useRejectPayment() {
  const refresh = useRefreshAfterReview();
  return useMutation({ mutationFn: rejectPayment, onSettled: refresh });
}
