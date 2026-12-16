import type { ListPaymentsQuery, PaymentStatus } from "@/lib/api/types";
import { searchTerm } from "@/lib/search";
import { toSearch } from "@/lib/url";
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

export const filtersToSearch = ({ status, q, overdue, duplicate }: PaymentFilters) =>
  toSearch({
    status: status === "PENDING" ? null : status,
    q,
    overdue: overdue && status === "PENDING",
    duplicate_reference: duplicate,
  });

export const hasFilters = ({ q, overdue, duplicate }: PaymentFilters) => !!searchTerm(q) || overdue || duplicate;

/** What the server gets. A one-letter search is not sent at all. */
export function toQuery({ status, q, overdue, duplicate }: PaymentFilters): ListPaymentsQuery {
  const query: ListPaymentsQuery = { status };
  const text = searchTerm(q);
  if (text) query.q = text;
  if (overdue && status === "PENDING") query.overdue = 1;
  if (duplicate) query.duplicate_reference = 1;
  return query;
}
