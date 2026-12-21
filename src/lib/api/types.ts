// Convenience aliases over the generated schema. Never edit schema.d.ts by hand: run `npm run gen:api`.
import type { components, operations } from "./schema";

type Schemas = components["schemas"];

export type AdminUser = Schemas["AdminUser"];
export type AdminRole = Schemas["AdminRole"];
export type AdminPermission = Schemas["AdminPermission"];
export type ErrorCode = Schemas["ErrorCode"];
export type ErrorResponse = Schemas["ErrorResponse"];

export type AdminMeResponse = operations["adminMe"]["responses"][200]["content"]["application/json"];
export type AdminOverview = Schemas["AdminOverview"];
export type AdminPayment = Schemas["AdminPayment"];
export type PaymentStatus = AdminPayment["status"];
export type ListPaymentsQuery = NonNullable<operations["adminListPayments"]["parameters"]["query"]>;
export type PaymentMethod = Schemas["PaymentMethod"];
export type PaymentRejectionReason = Schemas["PaymentRejectionReason"];
export type RevenueReport = Schemas["RevenueReport"];
export type RevenueTotals = Schemas["RevenueTotals"];

export type CreateAdminUserBody = operations["adminCreateAdminUser"]["requestBody"]["content"]["application/json"];
export type UpdateAdminUserBody = operations["adminUpdateAdminUser"]["requestBody"]["content"]["application/json"];

export type MerchantStatus = Schemas["MerchantStatus"];
export type AdminMerchant = Schemas["AdminMerchant"];
export type AdminMerchantDetail = Schemas["AdminMerchantDetail"];
export type ListMerchantsQuery = NonNullable<operations["adminListMerchants"]["parameters"]["query"]>;
export type UpdateMerchantIdentityBody =
  operations["adminUpdateMerchantIdentity"]["requestBody"]["content"]["application/json"];
export type ExtendTrialBody = operations["adminExtendTrial"]["requestBody"]["content"]["application/json"];
export type MerchantCard = AdminMerchantDetail["cards"][number];
export type MerchantLink = operations["adminRemoveMerchantLink"]["parameters"]["path"]["link"];
export type AuditLogEntry = Schemas["AuditLogEntry"];
export type AuditAction = Schemas["AuditAction"];
export type AuditSubjectType = NonNullable<NonNullable<operations["adminListAuditLogs"]["parameters"]["query"]>["subject_type"]>;
export type DeletionRequest = Schemas["DeletionRequest"];
export type DeletionRequestInput = Schemas["DeletionRequestInput"];
export type AdminLookup = Schemas["AdminLookup"];
export type AdminLookupItem = Schemas["AdminLookupItem"];
/** GET /admin/lookups: the merchant filters' lists and the type list for editing a merchant, inactive ones too. */
export type MerchantLookups = operations["adminLookups"]["responses"][200]["content"]["application/json"]["data"];
export type CreateBusinessTypeBody =
  operations["adminCreateBusinessType"]["requestBody"]["content"]["application/json"];
export type CreateIconBody = operations["adminCreateIcon"]["requestBody"]["content"]["application/json"];
/** The same for a business type and an icon (an icon's `key` never changes). */
export type UpdateLookupBody = operations["adminUpdateBusinessType"]["requestBody"]["content"]["application/json"];

export type AdminCustomer = Schemas["AdminCustomer"];
export type CustomerCycle = NonNullable<AdminCustomer["cycles"]>[number];
export type AdminCardCycle = Schemas["AdminCardCycle"];
export type CycleStamp = AdminCardCycle["stamps"][number];
export type UpdateCustomerBirthdateBody =
  operations["adminUpdateCustomerBirthdate"]["requestBody"]["content"]["application/json"];

export type WaitlistEntry = Schemas["WaitlistEntry"];
export type AddWaitlistBody = operations["adminAddWaitlistEntry"]["requestBody"]["content"]["application/json"];
export type WaitlistStatus = Schemas["WaitlistStatus"];
export type ReviewWaitlistBody = operations["adminReviewWaitlistEntry"]["requestBody"]["content"]["application/json"];

export type AdminPackage = Schemas["AdminPackage"];
export type PackageDuration = AdminPackage["prices"][number]["duration_months"];
export type CreatePackageBody = operations["adminCreatePackage"]["requestBody"]["content"]["application/json"];
export type UpdatePackageBody = operations["adminUpdatePackage"]["requestBody"]["content"]["application/json"];

export type BillingSettings = operations["adminGetBillingSettings"]["responses"][200]["content"]["application/json"]["data"];
export type UpdateBillingSettingsBody =
  operations["adminUpdateBillingSettings"]["requestBody"]["content"]["application/json"];
export type AppSettings = Schemas["AppSettings"];
export type UpdateAppSettingsBody = operations["adminUpdateAppSettings"]["requestBody"]["content"]["application/json"];
export type AdminPaymentAccount = Schemas["AdminPaymentAccount"];
export type UpdatePaymentMethodBody =
  operations["adminUpdatePaymentMethod"]["requestBody"]["content"]["application/json"];
