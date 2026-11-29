"use client";

import {
  CaretRight,
  Cake,
  ChartLineUp,
  Megaphone,
  Palette,
  QrCode,
  Storefront,
  type Icon,
} from "@phosphor-icons/react";
import Image, { type StaticImageData } from "next/image";
import { useState, type CSSProperties } from "react";
import { focusRing } from "@/components/ui/styles";
import { cn } from "@/lib/cn";
import customerCode from "./screens/customer-code.webp";
import directory from "./screens/directory.webp";
import merchantBirthday from "./screens/merchant-birthday.webp";
import merchantCampaign from "./screens/merchant-campaign.webp";
import merchantCard from "./screens/merchant-card.webp";
import merchantScan from "./screens/merchant-scan.webp";
import merchantStats from "./screens/merchant-stats.webp";

type Item = { title: string; text: string };

/** One icon per item, in the same order as home.features.merchants.items. */
const icons: Icon[] = [Palette, QrCode, Megaphone, Cake, ChartLineUp, Storefront];

/**
 * One app screen per item, in the same order. The scan feature also shows the customer's code behind the
 * merchant's scanner. The names and numbers in the screens are samples, not live data.
 */
const screens: { front: StaticImageData; back?: StaticImageData }[] = [
  { front: merchantCard },
  { front: merchantScan, back: customerCode },
  { front: merchantCampaign },
  { front: merchantBirthday },
  { front: merchantStats },
  { front: directory },
];

/**
 * A phone cut off at the bottom, so it sits on the panel's bottom edge: a thin glossy frame, the front camera
 * and two side buttons.
 */
function Phone({ src, className }: { src: StaticImageData; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-t-[2.75rem] bg-linear-145 from-neutral-700 via-ink to-neutral-800 px-2.5 pt-2.5 shadow-2xl ring-[1.5px] ring-neutral-600",
        "before:absolute before:inset-x-0 before:top-5 before:z-10 before:mx-auto before:size-3 before:rounded-full before:bg-ink before:ring-2 before:ring-neutral-800",
        "after:absolute after:-end-0.75 after:top-30 after:h-16 after:w-0.75 after:rounded-e-sm after:bg-neutral-700 after:shadow-[0_5.5rem_0_var(--color-neutral-700)]",
        className,
      )}
    >
      <Image src={src} alt="" sizes="16rem" className="w-full rounded-t-[2.15rem]" />
    </div>
  );
}

/** The merchant features as a list; the one you click is explained in the panel beside it. */
export function MerchantFeatures({ items }: { items: Item[] }) {
  const [selected, setSelected] = useState(0);
  const current = items[selected] ?? items[0];
  if (!current) return null;
  const CurrentIcon = icons[selected] ?? Palette;
  const screen = screens[selected] ?? screens[0];

  return (
    <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_1.4fr] lg:gap-6">
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
        {items.map((item, index) => {
          const ItemIcon = icons[index] ?? Palette;
          const active = index === selected;
          return (
            <li key={index} data-reveal="up" style={{ "--reveal-delay": `${index * 80}ms` } as CSSProperties}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(index)}
                className={cn(
                  "relative flex w-full items-center gap-3 overflow-hidden rounded-xl border px-4 py-3 text-start font-bold transition-colors",
                  active
                    ? "border-brand bg-brand-soft text-fg"
                    : "border-border-strong bg-surface text-fg hover:border-neutral-400",
                  focusRing,
                )}
              >
                {active && <span aria-hidden className="absolute inset-y-0 start-0 w-1 bg-amber" />}
                <ItemIcon aria-hidden weight={active ? "fill" : "regular"} className="size-6 shrink-0 text-brand" />
                {item.title}
                <CaretRight
                  aria-hidden
                  weight="bold"
                  className="ms-auto size-4 shrink-0 text-fg-subtle rtl:-scale-x-100"
                />
              </button>
            </li>
          );
        })}
      </ul>

      <div
        aria-live="polite"
        data-reveal="end"
        style={{ "--reveal-delay": "200ms" } as CSSProperties}
        className="grid gap-8 overflow-hidden rounded-3xl bg-brand px-7 pt-9 text-neutral-0 sm:grid-cols-[1fr_auto] sm:px-9 sm:pt-11"
      >
        <div key={selected} className="flex animate-enter flex-col gap-4 sm:pb-9">
          <span className="grid size-14 place-items-center rounded-full bg-amber text-ink">
            <CurrentIcon aria-hidden weight="fill" className="size-7" />
          </span>
          <h4 className="text-2xl font-bold">{current.title}</h4>
          <p className="text-lg leading-8 text-neutral-0/80">{current.text}</p>
        </div>

        <div key={`screen-${selected}`} aria-hidden className="relative mx-auto flex animate-enter items-end self-end">
          {screen?.back && (
            <Phone
              src={screen.back}
              className="absolute start-0 bottom-0 w-48 origin-bottom -rotate-6 rtl:rotate-6 sm:w-52"
            />
          )}
          {screen && <Phone src={screen.front} className={cn("relative w-56 sm:w-62", screen.back && "ms-20")} />}
        </div>
      </div>
    </div>
  );
}
