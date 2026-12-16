"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Popover } from "@base-ui/react/popover";
import { CalendarBlank, CaretLeft, CaretRight } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/cn";
import { addDays, monthStart as monthOf } from "@/lib/days";
import { formatDateRange, todayKey, type DateRange } from "@/lib/format";
import { Button } from "./Button";
import { CalendarMonth, NavButton } from "./CalendarMonth";
import { useFieldControl } from "./Field";
import { controlBase, controlBorder, popupMotion, popupSurface } from "./styles";

export type { DateRange };

type DateRangePickerProps = {
  value: DateRange;
  /** Called once, with both days, when "تطبيق" is pressed. */
  onChange: (range: DateRange) => void;
  /** The last day that can be chosen (usually today), "YYYY-MM-DD". */
  max?: string;
  placeholder?: string;
  /** Set automatically inside a Field with an error. */
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
};

/**
 * Two days chosen on a calendar: the first tap sets the start, the second the end (tapping before the start moves the
 * start instead). Nothing changes until "تطبيق", so a half-chosen period never reaches the server. Two months side by
 * side from `sm`, one on a phone. Arrow keys move between days.
 */
export function DateRangePicker({
  value,
  onChange,
  max,
  placeholder = "اختر الفترة",
  invalid,
  disabled,
  className,
}: DateRangePickerProps) {
  const field = useFieldControl();
  const isInvalid = invalid ?? field?.invalid ?? false;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange>(value);
  const [hovered, setHovered] = useState("");
  // The later of the two months on screen
  const [month, setMonth] = useState(() => monthOf(value.to || value.from || max || todayKey()));
  const [focusDay, setFocusDay] = useState(value.to || value.from || max || todayKey());
  const gridRef = useRef<HTMLDivElement>(null);

  const openChange = (next: boolean) => {
    if (next) {
      // Every opening starts from the applied period, not from an abandoned draft
      const anchor = value.to || value.from || max || todayKey();
      setDraft(value);
      setMonth(monthOf(anchor));
      setFocusDay(anchor);
      setHovered("");
    }
    setOpen(next);
  };

  const pick = (day: string) => {
    setFocusDay(day);
    if (!draft.from || draft.to) return setDraft({ from: day, to: "" });
    if (day < draft.from) return setDraft({ from: day, to: "" });
    setDraft({ from: draft.from, to: day });
  };

  const apply = () => {
    onChange(draft);
    setOpen(false);
  };

  const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    // RTL: the left arrow goes forward in time
    const steps: Record<string, number> = { ArrowLeft: 1, ArrowRight: -1, ArrowDown: 7, ArrowUp: -7 };
    const step = steps[event.key];
    if (step === undefined) return;
    event.preventDefault();
    let next = addDays(focusDay, step);
    if (max && next > max) next = max;
    setFocusDay(next);
    // Keep the day on screen: the visible months are (month - 1, month)
    if (next < monthOf(month, -1)) setMonth(monthOf(next, 1));
    else if (next >= monthOf(month, 1)) setMonth(monthOf(next));
    requestAnimationFrame(() => gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${next}"]`)?.focus());
  };

  // The band while choosing the end: from the start to the hovered day
  const end = draft.to || (draft.from && hovered > draft.from ? hovered : "");
  const canGoNext = !max || monthOf(month, 1) <= max;
  const label = formatDateRange(value);

  return (
    <Popover.Root open={open} onOpenChange={openChange}>
      <Popover.Trigger
        id={field?.id}
        disabled={disabled ?? field?.disabled}
        aria-invalid={isInvalid || undefined}
        aria-describedby={field?.describedBy}
        className={cn(
          controlBase,
          controlBorder(isInvalid),
          "flex h-10.5 cursor-pointer items-center gap-2 px-3 text-start data-popup-open:border-brand data-popup-open:ring-3 data-popup-open:ring-brand/15",
          className,
        )}
      >
        <CalendarBlank aria-hidden className="size-4.5 shrink-0 text-brand" />
        <span className={cn("truncate", !label && "text-fg-subtle")}>{label || placeholder}</span>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="start" className="z-50 outline-none">
          <Popover.Popup className={cn(popupSurface, popupMotion, "origin-(--transform-origin) p-4")}>
            <Popover.Title className="sr-only">اختر الفترة</Popover.Title>

            <div className="relative">
              {/* Month arrows sit over the month titles: previous on the start side, next on the end side */}
              <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between">
                <NavButton label="الشهر السابق" onClick={() => setMonth(monthOf(month, -1))}>
                  <CaretRight aria-hidden className="size-4" />
                </NavButton>
                <NavButton label="الشهر التالي" disabled={!canGoNext} onClick={() => setMonth(monthOf(month, 1))}>
                  <CaretLeft aria-hidden className="size-4" />
                </NavButton>
              </div>

              <div ref={gridRef} onKeyDown={moveFocus} className="flex gap-6">
                {[monthOf(month, -1), month].map((first, index) => (
                  <CalendarMonth
                    key={first}
                    first={first}
                    // One month on a phone: the earlier one is hidden there
                    className={index === 0 ? "max-sm:hidden" : undefined}
                    draft={draft}
                    end={end}
                    max={max}
                    today={todayKey()}
                    focusDay={focusDay}
                    onPick={pick}
                    onHover={setHovered}
                  />
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-3">
              <p className="text-sm text-fg-muted" aria-live="polite">
                {draft.from && draft.to ? (
                  <span className="font-bold text-fg">{formatDateRange(draft)}</span>
                ) : draft.from ? (
                  "اختر يوم النهاية"
                ) : (
                  "اختر يوم البداية"
                )}
              </p>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setDraft({ from: "", to: "" })} disabled={!draft.from}>
                  مسح
                </Button>
                <Button size="sm" onClick={apply} disabled={!draft.from || !draft.to}>
                  تطبيق
                </Button>
              </div>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
