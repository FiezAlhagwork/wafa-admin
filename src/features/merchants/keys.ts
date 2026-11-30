import type { ListMerchantsQuery } from "@/lib/api/types";

/** The filters sent to the API (without the cursor). `status` takes `DELETED` too. */
export type MerchantsQuery = Pick<
  ListMerchantsQuery,
  "status" | "registration_step" | "q" | "trial_ending" | "governorate_id" | "business_type_id" | "package_id"
>;

export const merchantsKeys = {
  all: ["merchants"] as const,
  /** The filters are part of the key: each combination keeps its own pages. */
  list: (query: MerchantsQuery) => [...merchantsKeys.all, "list", query] as const,
  detail: (id: number) => [...merchantsKeys.all, "detail", id] as const,
  /** Under `all`: editing a type or a package (which refreshes the merchants) refreshes these lists too. */
  lookups: () => [...merchantsKeys.all, "lookups"] as const,
};
