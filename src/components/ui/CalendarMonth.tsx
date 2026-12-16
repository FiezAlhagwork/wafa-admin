import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { addDays, dayToDate as toDate, monthStart as monthOf } from "@/lib/days";
import type { DateRange } from "@/lib/format";
import { focusRing } from "./styles";

// The calendar inside DateRangePicker: the month arrows and one month of days.

// Calendar days are plain "YYYY-MM-DD" strings, built and read in UTC so no time zone can move them
const LOCALE = "ar-u-nu-latn";
const monthTitle = new Intl.DateTimeFormat(LOCALE, { timeZone: "UTC", month: "long", year: "numeric" });
const dayLong = new Intl.DateTimeFormat(LOCALE, {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

// The week starts on Saturday, as in Syria
const weekdays = [
  { short: "س", name: "السبت" },
  { short: "ح", name: "الأحد" },
  { short: "ن", name: "الاثنين" },
  { short: "ث", name: "الثلاثاء" },
  { short: "ر", name: "الأربعاء" },
  { short: "خ", name: "الخميس" },
  { short: "ج", name: "الجمعة" },
];
/** Column of a day in a Saturday-first week (JS counts from Sunday). */
const column = (key: string) => (toDate(key).getUTCDay() + 1) % 7;

export function NavButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "pointer-events-auto inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-fg-muted hover:bg-neutral-100 hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent",
        focusRing,
      )}
    >
      {children}
    </button>
  );
}

type MonthProps = {
  /** "YYYY-MM-01". */
  first: string;
  draft: DateRange;
  /** The end of the band: the chosen end, or the hovered day while choosing it. */
  end: string;
  max?: string;
  today: string;
  focusDay: string;
  onPick: (day: string) => void;
  onHover: (day: string) => void;
  className?: string;
};

export function CalendarMonth({ first, draft, end, max, today, focusDay, onPick, onHover, className }: MonthProps) {
  const next = monthOf(first, 1);
  const days: string[] = [];
  for (let day = first; day < next; day = addDays(day, 1)) days.push(day);
  // The tab stop of the grid: the focused day if it is in this month, otherwise none here
  const tabDay = days.includes(focusDay) ? focusDay : "";

  return (
    <div className={cn("w-70", className)}>
      <p className="flex h-8 items-center justify-center text-sm font-bold text-fg">
        {monthTitle.format(toDate(first))}
      </p>
      <div className="mt-2" onMouseLeave={() => onHover("")}>
        <div aria-hidden className="grid grid-cols-7">
          {weekdays.map((weekday) => (
            <abbr
              key={weekday.name}
              title={weekday.name}
              className="flex h-8 items-center justify-center text-xs font-medium text-fg-muted no-underline"
            >
              {weekday.short}
            </abbr>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {days.map((day, index) => {
            const col = column(day);
            const start = day === draft.from;
            const finish = !!end && day === end;
            const inBand = !!draft.from && !!end && day > draft.from && day < end;
            const banded = !!draft.from && !!end && end !== draft.from && (start || finish || inBand);
            const off = !!max && day > max;
            return (
              <div
                key={day}
                style={index === 0 ? { gridColumnStart: col + 1 } : undefined}
                className={cn(
                  "flex h-10 items-center justify-center",
                  banded && "bg-brand-soft",
                  // The band is rounded where it starts and ends, and at the edges of each week row
                  banded && (start || col === 0) && "rounded-s-full",
                  banded && (finish || col === 6) && "rounded-e-full",
                )}
              >
                <button
                  type="button"
                  data-day={day}
                  tabIndex={day === tabDay ? 0 : -1}
                  disabled={off}
                  aria-label={dayLong.format(toDate(day))}
                  aria-current={day === today ? "date" : undefined}
                  aria-pressed={start || finish}
                  onClick={() => onPick(day)}
                  onMouseEnter={() => onHover(day)}
                  className={cn(
                    "relative flex size-10 cursor-pointer items-center justify-center rounded-full text-sm tabular-nums transition-colors",
                    "outline-none focus-visible:ring-2 focus-visible:ring-focus",
                    start || finish
                      ? "bg-brand font-bold text-brand-on"
                      : inBand
                        ? "text-brand hover:bg-brand/10"
                        : "text-fg hover:bg-neutral-100",
                    off && "cursor-not-allowed text-fg-subtle/60 hover:bg-transparent",
                  )}
                >
                  {Number(day.slice(8))}
                  {/* Today: an amber dot under the number */}
                  {day === today && !start && !finish && (
                    <span aria-hidden className="absolute bottom-1 size-1 rounded-full bg-amber" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
