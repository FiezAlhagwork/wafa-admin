import type { ListPaymentsQuery } from "@/lib/api/types";

export const paymentsKeys = {
  all: ["payments"] as const,
  /** The filters are part of the key: each combination keeps its own pages. */
  list: (query: ListPaymentsQuery) => [...paymentsKeys.all, "list", query] as const,
  /** A short first page (the home page's preview): its own key, so it never mixes with the tab's pages. */
  preview: (limit: number) => [...paymentsKeys.all, "preview", { limit }] as const,
  /** Every payment with this exact reference, any status: compared with a payment flagged as a duplicate. */
  sameReference: (reference: string) => [...paymentsKeys.all, "same-reference", reference] as const,
  detail: (id: number) => [...paymentsKeys.all, "detail", id] as const,
};
