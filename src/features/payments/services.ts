import { api } from "@/lib/api/client";
import { getCursorPage } from "@/lib/api/cursor";
import type { AdminPayment, ListPaymentsQuery, PaymentRejectionReason } from "@/lib/api/types";

/**
 * GET /admin/payments: PENDING comes oldest first, the rest newest first. `next_cursor: null` = the end. Every filter
 * (search, overdue, duplicate reference, one exact reference) is applied by the server, together.
 */
export function listPayments(query: ListPaymentsQuery, { cursor, limit }: { cursor?: string; limit?: number } = {}) {
  // `limit`: how many the server returns (the home page asks for a few)
  return getCursorPage("/admin/payments", { ...query, cursor, limit });
}

/** GET /admin/payments/{id}: also gives a fresh `proof_url` (signed, valid 30 minutes). */
export async function getPayment(id: number): Promise<AdminPayment> {
  const { data } = await api.get<{ data: AdminPayment }>(`/admin/payments/${id}`);
  return data.data;
}

/** POST /admin/payments/{id}/approve: no body. 409 PAYMENT_NOT_PENDING if someone already decided. */
export async function approvePayment(id: number): Promise<AdminPayment> {
  const { data } = await api.post<{ data: AdminPayment }>(`/admin/payments/${id}/approve`);
  return data.data;
}

/** POST /admin/payments/{id}/reject: the reason is one of four fixed values and reaches the merchant. */
export async function rejectPayment({ id, reason }: { id: number; reason: PaymentRejectionReason }): Promise<AdminPayment> {
  const { data } = await api.post<{ data: AdminPayment }>(`/admin/payments/${id}/reject`, { reason });
  return data.data;
}
