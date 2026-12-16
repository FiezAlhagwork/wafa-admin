import { cn } from "@/lib/cn";

const tones = { success: "bg-success", teal: "bg-teal" };

type ProgressBarProps = {
  /** How far, out of `max`. Read out rounded. */
  value: number;
  max?: number;
  /** What it measures, for screen readers ("الأختام"). */
  label: string;
  tone?: keyof typeof tones;
  className?: string;
};

/** A thin bar: how far into a period, or into a card's stamps. Never fuller than `max`. */
export function ProgressBar({ value, max = 100, label, tone = "success", className }: ProgressBarProps) {
  const percent = max > 0 ? Math.min(100, (value * 100) / max) : 0;
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn("block h-2 overflow-hidden rounded-full bg-neutral-100", className)}
    >
      <span className={cn("block h-full rounded-full", tones[tone])} style={{ width: `${percent}%` }} />
    </span>
  );
}
