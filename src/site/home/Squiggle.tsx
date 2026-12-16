import { cn } from "@/lib/cn";

/** The hand-drawn amber wave under a heading's key words (the hero title, the waiting list). Decorative. */
export function Squiggle({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 12"
      preserveAspectRatio="none"
      className={cn("block h-3 w-full fill-none stroke-amber stroke-[4]", className)}
    >
      <path
        d="M2 8 Q12 1 22 7 T42 7 T62 7 T82 7 T102 7 T122 7 T142 7 T162 7 T182 7 T198 7"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
