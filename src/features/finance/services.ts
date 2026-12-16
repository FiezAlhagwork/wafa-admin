import { api } from "@/lib/api/client";
import { getCursorPage } from "@/lib/api/cursor";
import type { RevenueReport } from "@/lib/api/types";
import type { DayRange } from "./filters";
import type { HistoryParams } from "./keys";

/**
 * GET /admin/finance/report: the approved payments between two days (by approval day, Damascus time). Without days the
 * server counts from the first of this month to today. The amounts are the ones stored with each payment.
 */
export async function getRevenueReport(range: DayRange): Promise<RevenueReport> {
  const { data } = await api.get<{ data: RevenueReport }>("/admin/finance/report", { params: range });
  return data.data;
}

/** GET /admin/finance/payments: every payment, newest first, read only. The days are upload days. */
export function listPaymentHistory(params: HistoryParams, cursor?: string) {
  return getCursorPage("/admin/finance/payments", {
    status: params.status || undefined,
    method: params.method || undefined,
    merchant_id: params.merchantId ?? undefined,
    from: params.from,
    to: params.to,
    cursor,
  });
}
