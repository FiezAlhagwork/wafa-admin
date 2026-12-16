import { cn } from "@/lib/cn";

/**
 * The logo, for a white circle on blue (the header and the footer). The image is transparent, so it is painted
 * with two masks of it: all of it brand blue, then the two dots (the bottom-left corner the clip leaves) amber on top.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("relative block", className)}>
      <span
        className="absolute inset-0 bg-brand mask-contain mask-center mask-no-repeat"
        style={{ maskImage: "url(/brand/wafa-logo.webp)", WebkitMaskImage: "url(/brand/wafa-logo.webp)" }}
      />
      <span
        className="absolute inset-0 bg-amber mask-contain mask-center mask-no-repeat print:bg-brand"
        style={{
          maskImage: "url(/brand/wafa-logo.webp)",
          WebkitMaskImage: "url(/brand/wafa-logo.webp)",
          clipPath: "inset(80% 64% 0 0)",
        }}
      />
    </span>
  );
}
