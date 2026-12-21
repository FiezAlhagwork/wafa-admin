// A fake backend for the development preview (/dev/shell): swaps the adapter of the one axios instance so the real
// screens, hooks and services run unchanged, without Clerk or the real API. Never imported outside /dev.

import { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import { api } from "@/lib/api/client";
import { createCustomerStore } from "./mock-customers";
import { createPackageStore, type PackageResult } from "./mock-packages";
import { createSettingsStore, type MethodResult } from "./mock-settings";
import { createDeletionStore } from "./mock-deletions";
import { createWaitlistStore } from "./mock-waitlist";
import { listAudit } from "./mock-audit";
import { createFinanceStore } from "./mock-finance";
import { createLookupStore, type LookupResult } from "./mock-lookups";
import { createMerchantStore, filterMerchantSeeds, governorates, toMerchant, toMerchantDetail } from "./mock-merchants";
import type { AddWaitlistBody, AdminOverview, AdminPayment, AdminUser, ReviewWaitlistBody, WaitlistStatus } from "@/lib/api/types";

export type MockScenario = "super_admin" | "admin" | "reviewer" | "support" | "loading" | "error";

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();
const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

function overview(withFinance: boolean): AdminOverview {
  return {
    merchants: {
      total: 1320,
      registering: 36,
      by_status: { TRIAL: 212, ACTIVE: 903, GRACE: 41, EXPIRED: 58, SUSPENDED: 12, PENDING_DELETION: 4, DELETED: 54 },
    },
    trials_ending_this_week: {
      count: 4,
      merchants: [
        { id: 1, business_name: "مقهى الياسمين", trial_ends_at: inDays(0) },
        { id: 2, business_name: "مخبز الشام", trial_ends_at: inDays(1) },
        { id: 3, business_name: "صالون لمسة للتجميل", trial_ends_at: inDays(3) },
        { id: 4, business_name: "مطعم الفرات", trial_ends_at: inDays(6) },
      ],
    },
    alerts: {
      payments_pending: 5,
      payments_overdue: 1,
      payments_duplicate_reference: 1,
      deletion_requests_new: 3,
      // Merchant 110, in its waiting period in the deletions mock
      merchants_pending_deletion: 1,
    },
    finance: withFinance ? { month: "2026-11", count: 86, price_usd: "1245.50", amount_syp: "16191500.00" } : null,
  };
}

// A receipt-looking picture, inline so the preview needs no network
const proofImage = (label: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="640" viewBox="0 0 480 640">
      <rect width="480" height="640" fill="#F7F7F5"/>
      <rect x="40" y="48" width="400" height="544" rx="16" fill="#FFFFFF" stroke="#D7D9DB"/>
      <circle cx="240" cy="132" r="36" fill="#17A398"/>
      <path d="M222 132l12 12 24-26" stroke="#FFFFFF" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="240" y="216" font-family="sans-serif" font-size="22" text-anchor="middle" fill="#14213D">Transfer completed</text>
      <text x="240" y="252" font-family="sans-serif" font-size="16" text-anchor="middle" fill="#6A7283">${label}</text>
      <rect x="72" y="300" width="336" height="2" fill="#E7E8E8"/>
      <text x="72" y="344" font-family="sans-serif" font-size="14" fill="#6A7283">Amount</text>
      <text x="408" y="344" font-family="sans-serif" font-size="16" text-anchor="end" fill="#14213D">591,500 SYP</text>
      <text x="72" y="388" font-family="sans-serif" font-size="14" fill="#6A7283">Reference</text>
      <text x="408" y="388" font-family="sans-serif" font-size="16" text-anchor="end" fill="#14213D">TX-84721903</text>
    </svg>`,
  )}`;

type Seed = {
  id: number;
  name: string | null;
  email?: string | null;
  packageName: string;
  months: 1 | 3 | 12;
  usd: string;
  syp: string;
  method: AdminPayment["method"];
  reference: string | null;
  status: AdminPayment["status"];
  hours: number;
  overdue?: boolean;
  duplicate?: boolean;
  reason?: AdminPayment["rejection_reason"];
};

const seeds: Seed[] = [
  { id: 1, name: "مقهى الياسمين", email: "yasmine@example.com", packageName: "المتوسطة", months: 3, usd: "45.50", syp: "591500.00", method: "sham_cash", reference: "94817263", status: "PENDING", hours: 74, overdue: true },
  { id: 2, name: "مخبز الشام", email: "sham.bakery@example.com", packageName: "الأساسية", months: 1, usd: "15.00", syp: "195000.00", method: "haram", reference: "TX-20931", status: "PENDING", hours: 20, duplicate: true },
  { id: 3, name: "صالون لمسة للتجميل", email: "lamsa@example.com", packageName: "المتقدمة", months: 12, usd: "320.00", syp: "4160000.00", method: "haram", reference: "TX-55102", status: "PENDING", hours: 9 },
  { id: 4, name: null, packageName: "الأساسية", months: 1, usd: "15.00", syp: "195000.00", method: "sham_cash", reference: "77120045", status: "PENDING", hours: 6 },
  { id: 5, name: "مطعم الفرات", email: "furat@example.com", packageName: "المتوسطة", months: 1, usd: "18.00", syp: "234000.00", method: "sham_cash", reference: null, status: "PENDING", hours: 2 },
  { id: 6, name: "عيادة الشفاء", email: "shifa@example.com", packageName: "المتقدمة", months: 3, usd: "90.00", syp: "1170000.00", method: "haram", reference: "TX-10002", status: "APPROVED", hours: 50 },
  { id: 7, name: "متجر النور", email: "alnoor@example.com", packageName: "الأساسية", months: 12, usd: "150.00", syp: "1950000.00", method: "sham_cash", reference: "55009981", status: "APPROVED", hours: 120 },
  { id: 8, name: "مكتبة الأفق", email: "ufuq@example.com", packageName: "المتوسطة", months: 1, usd: "18.00", syp: "234000.00", method: "haram", reference: "TX-30771", status: "REJECTED", hours: 30, reason: "amount_short" },
  // The other payment with payment 2's reference: approved weeks ago, for another merchant
  { id: 9, name: "مطعم الفرات", email: "furat@example.com", packageName: "الأساسية", months: 1, usd: "15.00", syp: "195000.00", method: "haram", reference: "TX-20931", status: "APPROVED", hours: 500, duplicate: true },
];

// The merchants of the merchant store (mock-merchants), so a payment's merchant opens the right page
const merchantIds: Record<string, number> = {
  "مقهى الياسمين": 101,
  "مخبز الشام": 102,
  "صالون لمسة للتجميل": 103,
  "مطعم الفرات": 104,
  "عيادة الشفاء": 105,
  "متجر النور": 106,
  "مكتبة الأفق": 107,
};

const toPayment = (seed: Seed): AdminPayment => ({
  id: seed.id,
  package: { id: 1, name: seed.packageName, cards_limit: 5, weekly_campaigns_limit: 2 },
  duration_months: seed.months,
  price_usd: seed.usd,
  exchange_rate: "13000.0000",
  amount_syp: seed.syp,
  method: seed.method,
  reference: seed.reference,
  proof_url: proofImage(seed.method === "sham_cash" ? "Sham Cash" : "Al Haram"),
  status: seed.status,
  rejection_reason: seed.reason ?? null,
  created_at: hoursAgo(seed.hours),
  reviewed_at: seed.status === "PENDING" ? null : hoursAgo(seed.hours - 2),
  period_starts_at: seed.status === "APPROVED" ? hoursAgo(seed.hours - 2) : null,
  merchant: seed.name ? { id: merchantIds[seed.name] ?? seed.id, business_name: seed.name, email: seed.email ?? null, status: "TRIAL" } : null,
  overdue: seed.overdue ?? false,
  duplicate_reference: seed.duplicate ?? false,
  reviewed_by: seed.status === "PENDING" ? null : { id: 1, name: "سامر الحلبي" },
  subscription_period_id: null,
});

const adminUserSeeds: AdminUser[] = [
  { id: 1, name: "سامر الحلبي", email: "samer@example.com", role: "super_admin", is_active: true, linked: true, last_login_at: hoursAgo(1) },
  { id: 2, name: "ليلى المراجعة", email: "layla.reviewer@example.com", role: "payments_reviewer", is_active: true, linked: true, last_login_at: hoursAgo(30) },
  { id: 3, name: "كريم الدعم", email: "karim.support@example.com", role: "support", is_active: true, linked: false, last_login_at: null },
  { id: 4, name: "هالة المدير", email: "hala.admin@example.com", role: "admin", is_active: false, linked: true, last_login_at: hoursAgo(24 * 40) },
];

/**
 * Failures the preview can cause on purpose (the "أعطال" row in /dev/shell), to see paths the fixtures never reach:
 * - `next`: the next write (any non-GET) answers 403 or 429 once, then this resets to null.
 * - `failNextPage`: every "load more" (a GET with a cursor past the first page) answers 500 until it is turned off.
 */
export type MockFaults = { next: "forbidden" | "rate-limited" | null; failNextPage: boolean };

let faults: MockFaults = { next: null, failNextPage: false };
const faultListeners = new Set<() => void>();

export function setMockFault(change: Partial<MockFaults>) {
  faults = { ...faults, ...change };
  faultListeners.forEach((listener) => listener());
}

export const getMockFaults = () => faults;

/** For useSyncExternalStore: the toolbar re-renders when a one-shot fault is used up. */
export function subscribeMockFaults(listener: () => void) {
  faultListeners.add(listener);
  return () => {
    faultListeners.delete(listener);
  };
}

// A real URL (Chrome refuses to open a data: URL in a new tab), signed anew on every fetch like the server's
let proofSignature = 0;
const freshProofUrl = () => `/dev/proof-sample.svg?sig=${++proofSignature}`;

const PAGE_SIZE = 3; // small on purpose, so "load more" shows up in the preview
const LATENCY_MS = 350;

// A copy, like JSON from a real server: the stores mutate their objects, and handing out the same reference would let
// React Query see "no change" after a refetch
const respond = <T,>(config: InternalAxiosRequestConfig, data: T): AxiosResponse<T> => ({
  data: structuredClone(data),
  status: 200,
  statusText: "OK",
  headers: {},
  config,
});

const failure = (config: InternalAxiosRequestConfig, status: number, code: string, details: Record<string, unknown> = {}) =>
  new AxiosError(code, String(status), config, null, {
    data: { error: { code, message: code, details } },
    status,
    statusText: "",
    headers: {},
    config,
  });

function createHandler(scenario: MockScenario): AxiosAdapter {
  // Only the roles with `view-financials` get the finance block on the home page; the others get null
  const canSeeFinance = scenario !== "admin" && scenario !== "support";
  const payments = seeds.map(toPayment);
  const adminUsers = adminUserSeeds.map((item) => ({ ...item }));
  const SELF_ID = 1;
  const byActiveThenName = (a: AdminUser, b: AdminUser) =>
    Number(b.is_active) - Number(a.is_active) || a.name.localeCompare(b.name, "ar");
  const bodyOf = <T,>(config: InternalAxiosRequestConfig): T =>
    (typeof config.data === "string" ? JSON.parse(config.data) : {}) as T;
  const merchants = createMerchantStore();
  const customers = createCustomerStore();
  const packages = createPackageStore();
  const lookups = createLookupStore();
  const deletions = createDeletionStore();
  const waitlist = createWaitlistStore();
  const finance = createFinanceStore(payments);
  // The roles with `execute-deletion-requests`, and who the preview acts as (shown as "by" on a request)
  const canDelete = scenario === "super_admin" || scenario === "admin";
  const actor = scenario === "admin" ? { id: 4, name: "هالة المدير" } : { id: 1, name: "سامر الحلبي" };
  const settings = createSettingsStore();
  // Only the super admin has `manage-settings`, like the real server
  const canManageSettings = scenario === "super_admin";
  // Only the super admin has `manage-packages`, like the real server
  const canManagePackages = scenario === "super_admin";
  // The roles with `manage-lookups`; the others get 403 on the business types, like the real server
  const canManageLookups = scenario === "super_admin" || scenario === "admin";
  // Merchant 105 is "suspended by someone else a moment ago" on the first try: shows the conflict path
  let conflictShown = false;

  return async (config) => {
    await new Promise((resolve) => setTimeout(resolve, LATENCY_MS));
    if (scenario === "loading") return new Promise<AxiosResponse>(() => {}); // never answers: the skeletons stay
    if (scenario === "error") throw failure(config, 500, "SERVER_ERROR");

    const url = config.url ?? "";
    const method = (config.method ?? "get").toLowerCase();

    if (method !== "get" && faults.next) {
      const fault = faults.next;
      setMockFault({ next: null });
      if (fault === "forbidden") throw failure(config, 403, "FORBIDDEN");
      throw failure(config, 429, "RATE_LIMITED", { retry_after_seconds: 30 });
    }
    if (method === "get" && faults.failNextPage && Number(config.params?.cursor ?? 0) > 0) {
      throw failure(config, 500, "SERVER_ERROR");
    }

    if (url === "/admin/overview") return respond(config, { data: overview(canSeeFinance) });

    if (url === "/admin/payments" && method === "get") {
      const params = (config.params ?? {}) as Record<string, string | number | undefined>;
      const q = String(params.q ?? "").trim().toLowerCase();
      if (q.length === 1) throw failure(config, 422, "VALIDATION_FAILED", { fields: { q: ["min"] } });
      // PENDING by default, except with `reference`: then every status unless one is sent
      const status = (params.status ?? (params.reference ? undefined : "PENDING")) as AdminPayment["status"] | undefined;
      const start = Number(params.cursor ?? 0);
      const digits = q.replace(/\D/g, "");
      const all = payments
        .filter((payment) => (status ? payment.status === status : true))
        .filter((payment) => (Number(params.overdue) === 1 ? payment.overdue : true))
        .filter((payment) => (Number(params.duplicate_reference) === 1 ? payment.duplicate_reference : true))
        .filter((payment) => (params.reference ? payment.reference === params.reference : true))
        .filter((payment) => {
          if (!q) return true;
          const merchant = merchants.find((seed) => seed.id === payment.merchant?.id);
          return (
            (payment.merchant?.business_name ?? "").toLowerCase().includes(q) ||
            !!payment.merchant?.email?.toLowerCase().includes(q) ||
            !!payment.reference?.toLowerCase().includes(q) ||
            (digits.length >= 6 && !!merchant?.phone?.replace(/\D/g, "").endsWith(digits.replace(/^0/, "")))
          );
        })
        // The queue comes oldest first, the rest newest first
        .sort((a, b) => (status === "PENDING" ? a.created_at.localeCompare(b.created_at) : b.created_at.localeCompare(a.created_at)));
      // Respects a smaller `limit` like the real server (the home page asks for 5); pages stay small so "load more" shows
      const next = start + Math.min(Number(config.params?.limit ?? PAGE_SIZE), PAGE_SIZE);
      return respond(config, {
        data: all.slice(start, next),
        meta: { next_cursor: next < all.length ? String(next) : null },
      });
    }

    // The merchant filters' lists, for every role that sees merchants (inactive items included, in the admin's order)
    if (url === "/admin/lookups" && method === "get") {
      if (scenario === "reviewer") throw failure(config, 403, "FORBIDDEN");
      const item = ({ id, name, is_active }: { id: number; name: string; is_active: boolean }) => ({ id, name, is_active });
      return respond(config, {
        data: {
          governorates: governorates.map(item),
          business_types: lookups.list("types").map(item),
          packages: packages.list().map(item),
        },
      });
    }

    if (url === "/admin/audit-logs" && method === "get") {
      // Only the super admin has `view-audit-log`, like the real server
      if (scenario !== "super_admin") throw failure(config, 403, "FORBIDDEN");
      const params = (config.params ?? {}) as Record<string, string | undefined>;
      if (params.subject_id && !params.subject_type) {
        throw failure(config, 422, "VALIDATION_FAILED", { fields: { subject_type: ["required"] } });
      }
      const start = Number(params.cursor ?? 0);
      const all = listAudit(params);
      const next = start + PAGE_SIZE;
      return respond(config, { data: all.slice(start, next), meta: { next_cursor: next < all.length ? String(next) : null } });
    }

    if (url.startsWith("/admin/finance/") && method === "get") {
      // Only the roles with `view-financials`, like the real server
      if (!canSeeFinance) throw failure(config, 403, "FORBIDDEN");
      const params = (config.params ?? {}) as Record<string, string | undefined>;
      if (params.from && params.to && params.from > params.to) {
        throw failure(config, 422, "VALIDATION_FAILED", { fields: { to: ["after_or_equal"] } });
      }
      if (url === "/admin/finance/report") return respond(config, { data: finance.report(params) });
      const start = Number(params.cursor ?? 0);
      const all = finance.history(params);
      const next = start + PAGE_SIZE;
      return respond(config, { data: all.slice(start, next), meta: { next_cursor: next < all.length ? String(next) : null } });
    }

    if (url === "/admin/merchants" && method === "get") {
      const params = (config.params ?? {}) as Record<string, string | undefined>;
      const start = Number(params.cursor ?? 0);
      const all = filterMerchantSeeds(merchants, params);
      const next = start + PAGE_SIZE;
      return respond(config, { data: all.slice(start, next).map(toMerchant), meta: { next_cursor: next < all.length ? String(next) : null } });
    }

    const lookupRoute = /^\/admin\/(business-types|icons)(?:\/(\d+))?$/.exec(url);
    if (lookupRoute) {
      if (!canManageLookups) throw failure(config, 403, "FORBIDDEN");
      const kind = lookupRoute[1] === "icons" ? "icons" : "types";
      const answer = (result: LookupResult, status = 200) => {
        if (result.ok) return { ...respond(config, { data: result.data }), status };
        if ("fields" in result) throw failure(config, 422, "VALIDATION_FAILED", { fields: result.fields });
        throw failure(config, 404, "NOT_FOUND");
      };
      if (!lookupRoute[2] && method === "get") return respond(config, { data: lookups.list(kind) });
      if (!lookupRoute[2] && method === "post") {
        const body = bodyOf<{ name: string; key?: string; sort_order?: number; is_active?: boolean }>(config);
        // The server checks the key against Phosphor; the preview asks the same library the screen uses
        const { iconByKey } = await import("@/features/lookups/phosphor");
        return answer(lookups.create(kind, body, iconByKey(body.key ?? "") !== null), 201);
      }
      if (lookupRoute[2] && method === "patch") return answer(lookups.update(kind, Number(lookupRoute[2]), bodyOf(config)));
    }

    const methodRoute = /^\/admin\/settings\/payment-methods\/(sham_cash|haram)(\/qr)?$/.exec(url);
    if (methodRoute) {
      if (!canManageSettings) throw failure(config, 403, "FORBIDDEN");
      const key = methodRoute[1] as "sham_cash" | "haram";
      const answer = (result: MethodResult) => {
        if (result.ok) return respond(config, { data: result.data });
        if ("fields" in result) throw failure(config, 422, "VALIDATION_FAILED", { fields: result.fields });
        throw failure(config, 404, "NOT_FOUND");
      };
      if (!methodRoute[2] && method === "patch") return answer(settings.updateMethod(key, bodyOf(config)));
      if (methodRoute[2] && method === "post") {
        return answer(settings.uploadQr(key, config.data instanceof FormData ? config.data.get("qr") : null));
      }
      if (methodRoute[2] && method === "delete") return answer(settings.removeQr(key));
    }

    const settingsRoute = /^\/admin\/settings\/(billing|app)$/.exec(url);
    if (settingsRoute) {
      if (!canManageSettings) throw failure(config, 403, "FORBIDDEN");
      const billing = settingsRoute[1] === "billing";
      if (method === "get") return respond(config, { data: billing ? settings.billing() : settings.app() });
      if (method === "patch") {
        const result = billing ? settings.updateBilling(bodyOf(config)) : settings.updateApp(bodyOf(config));
        if (!result.ok) throw failure(config, 422, "VALIDATION_FAILED", { fields: result.fields });
        return respond(config, { data: result.data });
      }
    }

    const packageRoute = /^\/admin\/packages(?:\/(\d+))?$/.exec(url);
    if (packageRoute) {
      if (!canManagePackages) throw failure(config, 403, "FORBIDDEN");
      const answer = (result: PackageResult, status = 200) => {
        if ("data" in result) return { ...respond(config, { data: result.data }), status };
        if ("fields" in result) throw failure(config, 422, "VALIDATION_FAILED", { fields: result.fields });
        throw failure(config, 404, "NOT_FOUND");
      };
      if (!packageRoute[1] && method === "get") return respond(config, { data: packages.list() });
      if (!packageRoute[1] && method === "post") return answer(packages.create(bodyOf(config)), 201);
      if (packageRoute[1] && method === "patch") return answer(packages.update(Number(packageRoute[1]), bodyOf(config)));
    }

    // Deletion requests: the list, cancelling a merchant's, and the two ways one is made (merchant, customer)
    if (url === "/admin/deletion-requests" && method === "get") {
      if (!canDelete) throw failure(config, 403, "FORBIDDEN");
      const start = Number(config.params?.cursor ?? 0);
      const all = deletions.list((config.params ?? {}) as Record<string, string | number | undefined>);
      const next = start + PAGE_SIZE;
      return respond(config, { data: all.slice(start, next), meta: { next_cursor: next < all.length ? String(next) : null } });
    }
    const cancelRoute = /^\/admin\/deletion-requests\/(\d+)\/cancel$/.exec(url);
    if (cancelRoute && method === "post") {
      if (!canDelete) throw failure(config, 403, "FORBIDDEN");
      const result = deletions.cancel(Number(cancelRoute[1]));
      if (!result.ok) throw failure(config, result.code === "NOT_FOUND" ? 404 : 409, result.code);
      const seed = merchants.find((item) => item.id === result.merchantId);
      if (seed) {
        // Back to the status its dates give, or suspended if it was before
        const before = seed.statusBeforeDeletion ?? "ACTIVE";
        seed.status = before === "SUSPENDED" ? before : seed.endsInDays !== null && seed.endsInDays < 0 ? "EXPIRED" : before;
        seed.deletion = undefined;
        seed.pendingDeletion = false;
        seed.statusBeforeDeletion = undefined;
      }
      return respond(config, { data: result.data });
    }
    const deletionRoute = /^\/admin\/(merchants|customers)\/(\d+)\/deletion$/.exec(url);
    if (deletionRoute && method === "post") {
      if (!canDelete) throw failure(config, 403, "FORBIDDEN");
      const body = bodyOf<{ source?: string; note?: string | null }>(config);
      const fields: Record<string, string[]> = {};
      if (!body.source) fields.source = ["required"];
      else if (!["web", "email", "support"].includes(body.source)) fields.source = ["invalid"];
      if ((body.note?.length ?? 0) > 255) fields.note = ["max"];
      if (Object.keys(fields).length > 0) throw failure(config, 422, "VALIDATION_FAILED", { fields });
      const input = { source: body.source as "web" | "email" | "support", note: body.note ?? null };
      const id = Number(deletionRoute[2]);

      if (deletionRoute[1] === "customers") {
        if (!customers.get(id)) throw failure(config, 404, "NOT_FOUND");
        customers.remove(id);
        return { ...respond(config, { data: deletions.deleteCustomer(id, input, actor) }), status: 201 };
      }
      const seed = merchants.find((item) => item.id === id);
      if (!seed) throw failure(config, 404, "NOT_FOUND");
      const current: string | null = seed.status;
      if (current === "PENDING_DELETION" || current === "DELETED") {
        throw failure(config, 409, "MERCHANT_STATUS_CONFLICT", { status: current });
      }
      const created = deletions.scheduleMerchant({ id, name: seed.name }, input, actor);
      seed.statusBeforeDeletion = seed.status;
      seed.status = "PENDING_DELETION";
      seed.deletion = { id: created.id, requested_at: created.requested_at, executes_at: created.executes_at! };
      return { ...respond(config, { data: created }), status: 201 };
    }

    const merchantRoute = /^\/admin\/merchants\/(\d+)(?:\/(suspend|reactivate|trial-extension|cover|links\/(?:instagram|facebook|maps)))?$/.exec(url);
    if (merchantRoute) {
      const seed = merchants.find((item) => item.id === Number(merchantRoute[1]));
      if (!seed) throw failure(config, 404, "NOT_FOUND");
      const route = merchantRoute[2];
      if (!route && method === "get") return respond(config, { data: toMerchantDetail(seed) });

      // Every action: a reason of 3–255 characters, and the other fields by the same rules as the server
      const body = bodyOf<{ reason?: string; business_name?: string; business_type_id?: number; days?: number }>(config);
      const fields: Record<string, string[]> = {};
      const reason = body.reason?.trim() ?? "";
      if (reason.length < 3) fields.reason = [reason ? "min" : "required"];
      if (reason.length > 255) fields.reason = ["max"];
      if (body.business_name !== undefined) {
        const name = body.business_name.trim();
        if (name.length < 2) fields.business_name = ["min"];
        if (name.length > 80) fields.business_name = ["max"];
      }
      if (
        body.business_type_id !== undefined &&
        !lookups.types().some((type) => type.id === body.business_type_id && type.is_active)
      ) {
        fields.business_type_id = ["exists"];
      }
      const days = Number(body.days);
      if (route === "trial-extension" && !(Number.isInteger(days) && days >= 1 && days <= 90)) {
        fields.days = [days > 90 ? "max" : "min"];
      }
      if (Object.keys(fields).length > 0) throw failure(config, 422, "VALIDATION_FAILED", { fields });

      const status: string | null = seed.status;
      const conflict = () => failure(config, 409, "MERCHANT_STATUS_CONFLICT", { status });

      if (route === "suspend" && method === "post") {
        if (status === "SUSPENDED" || status === "PENDING_DELETION" || status === "DELETED") throw conflict();
        seed.statusBeforeSuspension = seed.status;
        seed.status = "SUSPENDED";
        seed.suspensionReason = reason;
        seed.suspendedAt = new Date().toISOString();
        if (seed.id === 105 && !conflictShown) {
          conflictShown = true;
          seed.suspensionReason = "قرار مدير آخر: شكاوى متكررة من الزبائن";
          throw failure(config, 409, "MERCHANT_STATUS_CONFLICT", { status: "SUSPENDED" });
        }
        return respond(config, { data: toMerchantDetail(seed).subscription });
      }

      if (route === "reactivate" && method === "post") {
        if (status !== "SUSPENDED") throw conflict();
        // Back to what the dates say now: an ended subscription comes back EXPIRED
        seed.status =
          seed.endsInDays !== null && seed.endsInDays < 0 ? "EXPIRED" : (seed.statusBeforeSuspension ?? "ACTIVE");
        seed.suspensionReason = undefined;
        seed.suspendedAt = undefined;
        seed.statusBeforeSuspension = undefined;
        return respond(config, { data: toMerchantDetail(seed).subscription });
      }

      if (route === "trial-extension" && method === "post") {
        if (status !== "TRIAL" && status !== "EXPIRED") {
          throw failure(config, 422, "TRIAL_NOT_EXTENDABLE", { reason: "status" });
        }
        if (status === "EXPIRED" && !seed.neverPaid) throw failure(config, 422, "TRIAL_NOT_EXTENDABLE", { reason: "paid" });
        // After the trial end, or after today if it ended (so an expired trial is a trial again)
        seed.endsInDays = Math.max(seed.endsInDays ?? 0, 0) + days;
        seed.status = "TRIAL";
        return respond(config, { data: toMerchantDetail(seed).subscription });
      }

      if (route?.startsWith("links/") && method === "delete") {
        const field = `${route.slice("links/".length)}_url` as "instagram_url" | "facebook_url" | "maps_url";
        if (!seed.links?.[field]) throw failure(config, 404, "NOT_FOUND");
        seed.links = { ...seed.links, [field]: null };
        return respond(config, { data: toMerchantDetail(seed) });
      }

      if (route === "cover" && method === "delete") {
        seed.hasCover = false;
        return respond(config, { data: toMerchantDetail(seed) });
      }

      if (!route && method === "patch") {
        if (body.business_name !== undefined) seed.name = body.business_name.trim();
        const type = lookups.types().find((item) => item.id === body.business_type_id);
        if (type) seed.type = type.name;
        return respond(config, { data: toMerchantDetail(seed) });
      }
    }

    // The waitlist: every role that sees merchants (the reviewer gets 403, like the server)
    if (url === "/admin/waitlist") {
      if (scenario === "reviewer") throw failure(config, 403, "FORBIDDEN");
      if (method === "get") {
        const q = String(config.params?.q ?? "");
        if (q.trim().length === 1) throw failure(config, 422, "VALIDATION_FAILED", { fields: { q: ["min"] } });
        const status = config.params?.status as WaitlistStatus | undefined;
        if (status && !["new", "verified", "rejected"].includes(status)) {
          throw failure(config, 422, "VALIDATION_FAILED", { fields: { status: ["in"] } });
        }
        const found = waitlist.list(q, status);
        const start = Number(config.params?.cursor ?? 0);
        const next = start + PAGE_SIZE;
        return respond(config, {
          // `total` counts every entry but the rejected ones, whatever the filter
          data: found.slice(start, next),
          meta: { next_cursor: next < found.length ? String(next) : null, total: waitlist.total() },
        });
      }
      if (method === "post") {
        const addedBy = scenario === "support" ? { id: 3, name: "كريم الدعم" } : actor;
        const result = waitlist.add(bodyOf<AddWaitlistBody>(config), lookups.types(), addedBy);
        if (!result.ok) throw failure(config, 422, "VALIDATION_FAILED", { fields: "fields" in result ? result.fields : {} });
        return { ...respond(config, { data: result.data }), status: 201 };
      }
    }
    const waitlistEntry = url.match(/^\/admin\/waitlist\/(\d+)$/);
    if (waitlistEntry && method === "patch") {
      if (scenario === "reviewer") throw failure(config, 403, "FORBIDDEN");
      const reviewer = scenario === "support" ? { id: 3, name: "كريم الدعم" } : actor;
      const result = waitlist.review(Number(waitlistEntry[1]), bodyOf<ReviewWaitlistBody>(config), reviewer);
      if (!result.ok) {
        if ("notFound" in result) throw failure(config, 404, "NOT_FOUND");
        throw failure(config, 422, "VALIDATION_FAILED", { fields: result.fields });
      }
      return respond(config, { data: result.data });
    }

    // Customers: found by the full number only, like the server (both 09… and +9639…)
    if (url === "/admin/customers" && method === "get" && !config.params?.phone) {
      // The full list: `browse-customers` only (the super admin)
      if (scenario !== "super_admin") throw failure(config, 403, "FORBIDDEN");
      const q = String(config.params?.q ?? "");
      if (q.trim().length === 1) throw failure(config, 422, "VALIDATION_FAILED", { fields: { q: ["min"] } });
      const all = customers.list(q);
      const start = Number(config.params?.cursor ?? 0);
      const next = start + PAGE_SIZE;
      return respond(config, {
        data: all.slice(start, next),
        meta: { next_cursor: next < all.length ? String(next) : null, total: all.length },
      });
    }
    if (url === "/admin/customers" && method === "get") {
      const phone = String(config.params?.phone ?? "");
      if (!/^(?:09\d{8}|\+9639\d{8})$/.test(phone)) throw failure(config, 422, "VALIDATION_FAILED", { fields: { phone: ["format"] } });
      const found = customers.find(phone);
      return respond(config, { data: found ? [found] : [] });
    }

    const customerRoute = /^\/admin\/customers\/(\d+)(?:\/(reveal-phone))?$/.exec(url);
    if (customerRoute) {
      const id = Number(customerRoute[1]);
      if (!customers.get(id)) throw failure(config, 404, "NOT_FOUND");
      if (customerRoute[2] === "reveal-phone" && method === "post") return respond(config, { data: { phone: customers.phoneOf(id) } });
      if (!customerRoute[2] && method === "get") return respond(config, { data: customers.get(id) });
      if (!customerRoute[2] && method === "patch") {
        const body = bodyOf<{ birthdate?: string; reason?: string }>(config);
        const reason = body.reason?.trim() ?? "";
        const fields: Record<string, string[]> = {};
        if (reason.length < 3 || reason.length > 255) fields.reason = [reason.length > 255 ? "max" : "min"];
        if (!body.birthdate || !/^\d{4}-\d{2}-\d{2}$/.test(body.birthdate)) fields.birthdate = ["format"];
        if (Object.keys(fields).length > 0) throw failure(config, 422, "VALIDATION_FAILED", { fields });
        // Under 13 (by the year, enough for the preview)
        if (new Date().getFullYear() - Number(body.birthdate!.slice(0, 4)) < 13) {
          throw failure(config, 422, "UNDER_AGE", { min_age: 13 });
        }
        return respond(config, { data: customers.setBirthdate(id, body.birthdate!) });
      }
    }

    const cycleRoute = /^\/admin\/card-cycles\/(\d+)$/.exec(url);
    if (cycleRoute && method === "get") {
      const cycle = customers.cycle(Number(cycleRoute[1]));
      if (!cycle) throw failure(config, 404, "NOT_FOUND");
      return respond(config, { data: cycle });
    }

    const stampRoute = /^\/admin\/stamps\/(\d+)\/cancel$/.exec(url);
    if (stampRoute && method === "post") {
      const reason = bodyOf<{ reason?: string }>(config).reason?.trim() ?? "";
      if (reason.length < 3 || reason.length > 255) {
        throw failure(config, 422, "VALIDATION_FAILED", { fields: { reason: [reason.length > 255 ? "max" : "min"] } });
      }
      const outcome = customers.cancelStamp(Number(stampRoute[1]), reason, { id: 1, name: "سامر الحلبي" });
      if (outcome.result === "not_found") throw failure(config, 404, "NOT_FOUND");
      if (outcome.result === "redeemed") throw failure(config, 409, "REWARD_ALREADY_REDEEMED");
      return respond(config, { data: outcome.data });
    }

    const cardRoute = /^\/admin\/cards\/(\d+)\/suspend$/.exec(url);
    if (cardRoute && method === "post") {
      const cardId = Number(cardRoute[1]);
      const seed = merchants.find((item) => item.id === Math.floor(cardId / 10));
      const card = seed ? toMerchantDetail(seed).cards.find((item) => item.id === cardId) : undefined;
      if (!seed || !card) throw failure(config, 404, "NOT_FOUND");
      const reason = bodyOf<{ reason?: string }>(config).reason?.trim() ?? "";
      if (reason.length < 3 || reason.length > 255) {
        throw failure(config, 422, "VALIDATION_FAILED", { fields: { reason: [reason.length > 255 ? "max" : "min"] } });
      }
      // Already paused: nothing happens, like the server
      if (!seed.suspendedCardIds?.includes(cardId)) seed.suspendedCardIds = [...(seed.suspendedCardIds ?? []), cardId];
      return respond(config, {
        data: { id: card.id, merchant_id: seed.id, name: card.name, status: "suspended", suspended_at: new Date().toISOString() },
      });
    }

    if (url === "/admin/admin-users" && method === "get") return respond(config, { data: [...adminUsers].sort(byActiveThenName) });

    if (url === "/admin/admin-users" && method === "post") {
      const body = bodyOf<{ name: string; email: string; role: AdminUser["role"] }>(config);
      if (adminUsers.some((item) => item.email.toLowerCase() === body.email.toLowerCase())) {
        throw failure(config, 422, "VALIDATION_FAILED", { fields: { email: ["taken"] } });
      }
      const created: AdminUser = { id: adminUsers.length + 1, ...body, is_active: true, linked: false, last_login_at: null };
      adminUsers.push(created);
      return { ...respond(config, { data: created }), status: 201, statusText: "Created" };
    }

    const adminUserRoute = /^\/admin\/admin-users\/(\d+)$/.exec(url);
    if (adminUserRoute) {
      const target = adminUsers.find((item) => item.id === Number(adminUserRoute[1]));
      if (!target) throw failure(config, 404, "NOT_FOUND");
      const own = failure(config, 422, "VALIDATION_FAILED", { fields: { admin_user: ["invalid"] } });

      if (method === "delete") {
        if (target.id === SELF_ID) throw own;
        target.is_active = false;
        return respond(config, { data: target });
      }

      const body = bodyOf<Partial<Pick<AdminUser, "name" | "email" | "role" | "is_active">>>(config);
      if (target.id === SELF_ID && ((body.role && body.role !== target.role) || body.is_active === false)) throw own;
      if (body.email !== undefined && target.linked) throw failure(config, 422, "VALIDATION_FAILED", { fields: { email: ["prohibits"] } });
      Object.assign(target, body);
      return respond(config, { data: target });
    }

    const detail = /^\/admin\/payments\/(\d+)(?:\/(approve|reject))?$/.exec(url);
    const payment = detail ? payments.find((item) => item.id === Number(detail[1])) : undefined;
    if (!detail || !payment) throw failure(config, 404, "NOT_FOUND");

    if (!detail[2]) return respond(config, { data: { ...payment, proof_url: freshProofUrl() } });

    if (payment.status !== "PENDING") throw failure(config, 409, "PAYMENT_NOT_PENDING", { status: payment.status });

    // Payment 3 is "approved by someone else a moment ago": shows the conflict path
    if (payment.id === 3) {
      payment.status = "APPROVED";
      payment.reviewed_at = new Date().toISOString();
      throw failure(config, 409, "PAYMENT_NOT_PENDING", { status: "APPROVED" });
    }

    const body = bodyOf<{ reason?: AdminPayment["rejection_reason"] }>(config);
    payment.status = detail[2] === "approve" ? "APPROVED" : "REJECTED";
    payment.rejection_reason = detail[2] === "reject" ? (body.reason ?? null) : null;
    payment.reviewed_at = new Date().toISOString();
    payment.reviewed_by = { id: 1, name: "سامر الحلبي" };
    return respond(config, { data: payment });
  };
}

/**
 * Plug the fake backend into the shared axios instance. `activate` is idempotent and `deactivate` puts the real adapter
 * back (leaving /dev/shell must not leave the dashboard talking to fixtures).
 */
// The real adapter, taken once before any preview swaps it
const realAdapter = api.defaults.adapter;

export function createMockApi(scenario: MockScenario) {
  const handler = createHandler(scenario);

  return {
    activate() {
      api.defaults.adapter = handler;
    },
    // Only undoes its own swap: when the scenario changes, the new preview activates before the old one is cleaned up,
    // and the old cleanup must not knock the new fake backend out
    deactivate() {
      if (api.defaults.adapter === handler) api.defaults.adapter = realAdapter;
    },
  };
}
