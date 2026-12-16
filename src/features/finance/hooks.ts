"use client";

import { useQuery } from "@tanstack/react-query";
import { useInfiniteList } from "@/lib/hooks/useInfiniteList";
import type { DayRange } from "./filters";
import { financeKeys, type HistoryParams } from "./keys";
import { getRevenueReport, listPaymentHistory } from "./services";

/** `enabled: false` while the custom period is backwards (nothing to ask). */
export function useRevenueReport(range: DayRange, enabled = true) {
  return useQuery({ queryKey: financeKeys.report(range), queryFn: () => getRevenueReport(range), enabled });
}

export function usePaymentHistory(params: HistoryParams, enabled = true) {
  return useInfiniteList({
    queryKey: financeKeys.history(params),
    queryFn: (cursor) => listPaymentHistory(params, cursor),
    enabled,
  });
}
