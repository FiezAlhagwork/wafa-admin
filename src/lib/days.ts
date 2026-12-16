// Calendar days as plain "YYYY-MM-DD" strings (the form the API and the date fields use). They are built and read in
// UTC, so no time zone can move a day. "Today" in Damascus comes from `todayKey()` in format.ts.

const pad = (value: number) => String(value).padStart(2, "0");

/** The day as a Date at UTC midnight. */
export function dayToDate(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date));
}

/** A UTC Date as its day. */
export const dateToDay = (date: Date) => `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;

export function addDays(day: string, days: number): string {
  const date = dayToDate(day);
  date.setUTCDate(date.getUTCDate() + days);
  return dateToDay(date);
}

/** The first day of the month `offset` months from `day`'s month. */
export function monthStart(day: string, offset = 0): string {
  const date = dayToDate(day);
  return dateToDay(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1)));
}

/** The last day of the month `offset` months from `day`'s month. */
export const monthEnd = (day: string, offset = 0) => addDays(monthStart(day, offset + 1), -1);
