import type { PaymentMethod, PaymentStatus } from "@/lib/api/types";
import { monthEnd, monthStart } from "@/lib/days";
import { todayKey } from "@/lib/format";
import { oneOf, positiveId, toSearch } from "@/lib/url";

export type FinanceView = "report" | "payments";
export type PeriodPreset = "all" | "this_month" | "last_month" | "last_3_months" | "this_year" | "custom";
export type HistoryStatus = PaymentStatus | "";
export type HistoryMethod = PaymentMethod | "";

/** The period as the URL keeps it: a preset (so a saved link stays "this month"), or two days for `custom`. */
export type Period = { preset: PeriodPreset; from: string; to: string };

export type FinanceFilters = {
  view: FinanceView;
  period: Period;
  /** The payments history only. */
  status: HistoryStatus;
  method: HistoryMethod;
  merchantId: number | null;
};

/** What the server gets: two "YYYY-MM-DD" days, either of them may be missing. */
export type DayRange = { from?: string; to?: string };

const presetsOf: Record<FinanceView, PeriodPreset[]> = {
  // The report has no "all time": without dates the server counts this month
  report: ["this_month", "last_month", "last_3_months", "this_year", "custom"],
  payments: ["all", "this_month", "last_month", "last_3_months", "this_year", "custom"],
};

export const defaultPreset: Record<FinanceView, PeriodPreset> = { report: "this_month", payments: "all" };

export const presetLabels: Record<PeriodPreset, string> = {
  all: "كل الفترات",
  this_month: "هذا الشهر",
  last_month: "الشهر الماضي",
  last_3_months: "آخر 3 أشهر",
  this_year: "هذه السنة",
  custom: "فترة مخصّصة",
};

export const presetOptions = (view: FinanceView) =>
  presetsOf[view].map((value) => ({ value, label: presetLabels[value] }));

const statuses: PaymentStatus[] = ["PENDING", "APPROVED", "REJECTED"];
const methods: PaymentMethod[] = ["sham_cash", "haram"];
const DAY = /^\d{4}-\d{2}-\d{2}$/;

const day = (value: string | null) => (value && DAY.test(value) ? value : "");

/**
 * `?view=payments&period=last_month&status=APPROVED&method=haram&merchant_id=12`, or `period=custom&from=…&to=…`.
 * Anything unknown falls back to the view's default.
 */
export function parseFilters(params: URLSearchParams): FinanceFilters {
  const view: FinanceView = params.get("view") === "payments" ? "payments" : "report";
  const history = view === "payments";

  return {
    view,
    period: {
      preset: oneOf(presetsOf[view], params.get("period"), defaultPreset[view]),
      from: day(params.get("from")),
      to: day(params.get("to")),
    },
    status: history ? oneOf(statuses, params.get("status")) : "",
    method: history ? oneOf(methods, params.get("method")) : "",
    merchantId: history ? positiveId(params.get("merchant_id")) : null,
  };
}

/** The defaults stay out of the URL. The report never carries the history's filters. */
export function filtersToSearch({ view, period, status, method, merchantId }: FinanceFilters): string {
  const history = view === "payments";
  const custom = period.preset === "custom";
  return toSearch({
    view: history ? view : null,
    period: period.preset === defaultPreset[view] ? null : period.preset,
    from: custom ? period.from : null,
    to: custom ? period.to : null,
    status: history ? status : null,
    method: history ? method : null,
    merchant_id: history ? merchantId : null,
  });
}

/** A custom period whose start is after its end: the screen says so and asks nothing. */
export const isBackwards = ({ preset, from, to }: Period) => preset === "custom" && !!from && !!to && from > to;

/** The days a period means, on Damascus calendar days. `all` sends nothing. */
export function periodRange({ preset, from, to }: Period, now: Date = new Date()): DayRange {
  const today = todayKey(now);

  switch (preset) {
    case "all":
      return {};
    case "this_month":
      return { from: monthStart(today), to: today };
    case "last_month":
      return { from: monthStart(today, -1), to: monthEnd(today, -1) };
    case "last_3_months":
      // This month and the two before it
      return { from: monthStart(today, -2), to: today };
    case "this_year":
      return { from: `${today.slice(0, 4)}-01-01`, to: today };
    case "custom":
      return { from: from || undefined, to: to || undefined };
  }
}
