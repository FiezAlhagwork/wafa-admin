import { searchTerm } from "@/lib/search";
import { oneOf, positiveId, toSearch } from "@/lib/url";
import type { MerchantsQuery } from "./keys";

/** `""` = every merchant. `NO_PACKAGE` and `NO_PIN` are merchants still registering: they have no status, only a step. */
export type StatusFilter = "" | NonNullable<MerchantsQuery["status"]> | "NO_PACKAGE" | "NO_PIN";

export type MerchantFilters = {
  q: string;
  status: StatusFilter;
  trialEnding: boolean;
  /** Ids from `GET /admin/lookups`; `null` = all. */
  governorateId: number | null;
  businessTypeId: number | null;
  packageId: number | null;
};

export const emptyFilters: MerchantFilters = {
  q: "",
  status: "",
  trialEnding: false,
  governorateId: null,
  businessTypeId: null,
  packageId: null,
};

const statuses: Exclude<StatusFilter, "">[] = [
  "TRIAL",
  "ACTIVE",
  "GRACE",
  "EXPIRED",
  "SUSPENDED",
  "PENDING_DELETION",
  "DELETED",
  "NO_PACKAGE",
  "NO_PIN",
];

/**
 * The filters live in the URL (`?q=&status=&trial_ending=week&governorate_id=&business_type_id=&package_id=`), so a
 * view can be saved and shared (a package's card links to its merchants).
 */
export function parseFilters(params: URLSearchParams): MerchantFilters {
  return {
    q: params.get("q") ?? "",
    status: oneOf(statuses, params.get("status")),
    trialEnding: params.get("trial_ending") === "week",
    governorateId: positiveId(params.get("governorate_id")),
    businessTypeId: positiveId(params.get("business_type_id")),
    packageId: positiveId(params.get("package_id")),
  };
}

export const filtersToSearch = (filters: MerchantFilters) =>
  toSearch({
    q: filters.q,
    status: filters.status,
    trial_ending: filters.trialEnding ? "week" : null,
    governorate_id: filters.governorateId,
    business_type_id: filters.businessTypeId,
    package_id: filters.packageId,
  });

export const hasFilters = (filters: MerchantFilters) =>
  filters.q !== "" ||
  filters.status !== "" ||
  filters.trialEnding ||
  filters.governorateId !== null ||
  filters.businessTypeId !== null ||
  filters.packageId !== null;

/** `q` must be 2–100 characters, so anything shorter is not sent at all (the server would answer 422). */
export function toQuery(filters: MerchantFilters): MerchantsQuery {
  const query: MerchantsQuery = {};
  const text = searchTerm(filters.q);
  if (text) query.q = text;
  if (filters.status === "NO_PACKAGE") query.registration_step = "package";
  else if (filters.status === "NO_PIN") query.registration_step = "pin";
  else if (filters.status) query.status = filters.status;
  if (filters.trialEnding) query.trial_ending = "week";
  if (filters.governorateId) query.governorate_id = filters.governorateId;
  if (filters.businessTypeId) query.business_type_id = filters.businessTypeId;
  if (filters.packageId) query.package_id = filters.packageId;
  return query;
}
