import type { ListPaymentsQuery, PaymentStatus } from "@/lib/api/types";
import { statusTabs } from "./labels";

export type PaymentFilters = {
  status: PaymentStatus;
  /** Merchant name, email or phone, or a payment reference. Sent from 2 characters (the server answers 422 below). */
  q: string;
  /** Pending payments past their review time; the queue only. */
  overdue: boolean;
  /** Payments whose reference was used by another payment too. */
  duplicate: boolean;
};

export const emptyFilters: PaymentFilters = { status: "PENDING", q: "", overdue: false, duplicate: false };

/** `?status=APPROVED&q=…&overdue=1&duplicate_reference=1`. PENDING is the default, so its URL stays clean. */
export function parseFilters(params: URLSearchParams): PaymentFilters {
  const status = statusTabs.find((tab) => tab.value === params.get("status"))?.value ?? "PENDING";
  return {
    status,
    q: params.get("q") ?? "",
    // "Past its review time" only means something for a payment still waiting
    overdue: status === "PENDING" && params.get("overdue") === "1",
    duplicate: params.get("duplicate_reference") === "1",
  };
}

export function filtersToSearch({ status, q, overdue, duplicate }: PaymentFilters): string {
  const params = new URLSearchParams();
  if (status !== "PENDING") params.set("status", status);
  if (q) params.set("q", q);
  if (overdue && status === "PENDING") params.set("overdue", "1");
  if (duplicate) params.set("duplicate_reference", "1");
  const search = params.toString();
  return search ? `?${search}` : "";
}

export const hasFilters = ({ q, overdue, duplicate }: PaymentFilters) => q.trim().length >= 2 || overdue || duplicate;

/** What the server gets. A one-letter search is not sent at all. */
export function toQuery({ status, q, overdue, duplicate }: PaymentFilters): ListPaymentsQuery {
  const query: ListPaymentsQuery = { status };
  const text = q.trim();
  if (text.length >= 2) query.q = text.slice(0, 100);
  if (overdue && status === "PENDING") query.overdue = 1;
  if (duplicate) query.duplicate_reference = 1;
  return query;
}
