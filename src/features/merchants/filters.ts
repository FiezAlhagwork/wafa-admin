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

const statuses = new Set<string>([
  "TRIAL",
  "ACTIVE",
  "GRACE",
  "EXPIRED",
  "SUSPENDED",
  "PENDING_DELETION",
  "DELETED",
  "NO_PACKAGE",
  "NO_PIN",
]);

const positive = (value: string | null) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
};

/**
 * The filters live in the URL (`?q=&status=&trial_ending=week&governorate_id=&business_type_id=&package_id=`), so a
 * view can be saved and shared (a package's card links to its merchants).
 */
export function parseFilters(params: URLSearchParams): MerchantFilters {
  const status = params.get("status") ?? "";
  return {
    q: params.get("q") ?? "",
    status: statuses.has(status) ? (status as StatusFilter) : "",
    trialEnding: params.get("trial_ending") === "week",
    governorateId: positive(params.get("governorate_id")),
    businessTypeId: positive(params.get("business_type_id")),
    packageId: positive(params.get("package_id")),
  };
}

export function filtersToSearch(filters: MerchantFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.status) params.set("status", filters.status);
  if (filters.trialEnding) params.set("trial_ending", "week");
  if (filters.governorateId) params.set("governorate_id", String(filters.governorateId));
  if (filters.businessTypeId) params.set("business_type_id", String(filters.businessTypeId));
  if (filters.packageId) params.set("package_id", String(filters.packageId));
  const search = params.toString();
  return search ? `?${search}` : "";
}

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
  const text = filters.q.trim();
  if (text.length >= 2) query.q = text.slice(0, 100);
  if (filters.status === "NO_PACKAGE") query.registration_step = "package";
  else if (filters.status === "NO_PIN") query.registration_step = "pin";
  else if (filters.status) query.status = filters.status;
  if (filters.trialEnding) query.trial_ending = "week";
  if (filters.governorateId) query.governorate_id = filters.governorateId;
  if (filters.businessTypeId) query.business_type_id = filters.businessTypeId;
  if (filters.packageId) query.package_id = filters.packageId;
  return query;
}
