"use client";

import {
  CaretRight,
  Cake,
  ChartLineUp,
  Check,
  Megaphone,
  Palette,
  QrCode,
  Storefront,
  type Icon,
} from "@phosphor-icons/react";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { focusRingOnBlue } from "../layout/styles";
import customerCode from "./screens/customer-code.webp";
import directory from "./screens/directory.webp";
import merchantBirthday from "./screens/merchant-birthday.webp";
import merchantCampaign from "./screens/merchant-campaign.webp";
import merchantCard from "./screens/merchant-card.webp";
import merchantScan from "./screens/merchant-scan.webp";
import merchantStats from "./screens/merchant-stats.webp";

type Item = { title: string; text: string; points?: string[] };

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
function Phone({
  src,
  className,
  style,
}: {
  src: StaticImageData;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      style={style}
      className={cn(
        "rounded-[2.75rem] bg-linear-145 from-neutral-700 via-ink to-neutral-800 p-2.5 shadow-[0_40px_60px_-15px_rgb(0_0_0/0.55)] ring-[1.5px] ring-neutral-600",
        "before:absolute before:inset-x-0 before:top-5 before:z-10 before:mx-auto before:size-3 before:rounded-full before:bg-ink before:ring-2 before:ring-neutral-800",
        "after:absolute after:-end-0.75 after:top-30 after:h-16 after:w-0.75 after:rounded-e-sm after:bg-neutral-700 after:shadow-[0_5.5rem_0_var(--color-neutral-700)]",
        className,
      )}
    >
      <Image src={src} alt="" sizes="16rem" className="w-full rounded-[2.15rem]" />
    </div>
  );
}

/** One panel for the merchant features, one at a time: the segments and the next button move between them. */
type Labels = { next: string };

export function MerchantFeatures({ items, labels }: { items: Item[]; labels: Labels }) {
  const [selected, setSelected] = useState(0);
  // The panel turns to the next feature on its own; it holds while the pointer or focus is inside it, and while
  // it is off screen. With reduced motion it never turns on its own.
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const held = hovered || focused || !onScreen;

  useEffect(() => {
    const node = panelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry?.isIntersecting ?? false), {
      threshold: 0.4,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const current = items[selected] ?? items[0];
  if (!current) return null;
  const CurrentIcon = icons[selected] ?? Palette;
  const screen = screens[selected] ?? screens[0];
  const nextIndex = (selected + 1) % items.length;

  return (
    <div
      ref={panelRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
      data-reveal="end"
      style={{ "--reveal-delay": "200ms" } as CSSProperties}
      className={cn(
        "relative isolate grid gap-8 rounded-3xl bg-brand px-7 pt-9 text-neutral-0 sm:mt-36 sm:grid-cols-[auto_1fr] sm:px-9 sm:pt-11 lg:gap-16 lg:px-16 lg:pt-14",
        // Faint dots, like the grid on a sheet of stamps.
        "bg-[radial-gradient(color-mix(in_oklab,var(--color-neutral-0)_9%,transparent)_1.6px,transparent_1.7px)] bg-size-[22px_22px]",
      )}
    >
      {/* The feature's number, big and faint in the top corner, clipped to the panel (the phone is not). */}
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-3xl select-none">
        <span
          key={`number-${selected}`}
          className="absolute end-5 -top-8 animate-enter text-[11rem] leading-none font-black text-neutral-0/6"
        >
          {String(selected + 1).padStart(2, "0")}
        </span>
      </span>

      <div className="flex flex-col gap-6 sm:pb-9 lg:pb-14">
        <div key={selected} aria-live={held ? "polite" : "off"} className="flex animate-enter flex-col items-start gap-4">
          <span className="grid size-14 place-items-center rounded-full bg-amber text-ink">
            <CurrentIcon aria-hidden weight="fill" className="size-7" />
          </span>
          <h4 className="text-2xl font-bold lg:text-3xl">
            {current.title}
            <svg
              aria-hidden
              viewBox="0 0 200 12"
              preserveAspectRatio="none"
              className="mt-2 block h-2.5 w-full fill-none stroke-amber stroke-[3.5]"
            >
              <path
                d="M2 8 Q12 1 22 7 T42 7 T62 7 T82 7 T102 7 T122 7 T142 7 T162 7 T182 7 T198 7"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </h4>
          <p className="max-w-md text-lg leading-8 text-neutral-0/80">{current.text}</p>
          {current.points && (
            <ul className="mt-1 grid gap-2.5">
              {current.points.map((point) => (
                <li key={point} className="flex items-center gap-2.5 text-base">
                  <span className="grid size-5.5 shrink-0 place-items-center rounded-full bg-amber text-ink">
                    <Check aria-hidden weight="bold" className="size-3.5" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Where you are among the features, and a button to the next one. */}
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex items-center">
            {items.map((item, index) => (
              <button
                key={index}
                type="button"
                aria-label={item.title}
                aria-current={index === selected}
                onClick={() => setSelected(index)}
                className={cn("grid h-6 place-items-center rounded-full px-0.75", focusRingOnBlue)}
              >
                <span
                  className={cn(
                    "relative block h-1.5 overflow-hidden rounded-full bg-neutral-0/25 transition-all duration-300",
                    index === selected ? "w-10" : "w-4.5",
                  )}
                >
                  {/* The active segment fills up while its feature stays; once full, the next one shows. */}
                  {index === selected && (
                    <span
                      key={`fill-${selected}`}
                      onAnimationEnd={() => setSelected(nextIndex)}
                      style={{ animationPlayState: held ? "paused" : "running" }}
                      className="absolute inset-y-0 start-0 animate-progress rounded-full bg-amber"
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setSelected(nextIndex)}
            className={cn(
              "ms-auto inline-flex items-center gap-2 rounded-full border border-neutral-0/30 bg-neutral-0/6 px-4 py-2 text-sm font-bold whitespace-nowrap transition-colors hover:bg-neutral-0/12",
              focusRingOnBlue,
            )}
          >
            {labels.next.replace("{title}", items[nextIndex]?.title ?? "")}
            <CaretRight aria-hidden weight="bold" className="size-4 rtl:-scale-x-100" />
          </button>
        </div>
      </div>

      {/*
        The whole phone sits on the start side (the right in Arabic), its top coming out over the panel's top edge,
        turned a little in 3D like a product shot. On small screens it sits under the text, inside the panel.
      */}
      <div
        key={`screen-${selected}`}
        aria-hidden
        className="relative isolate mx-auto mb-7 flex items-end self-end sm:order-first sm:-mt-40 sm:mb-9 lg:mb-10"
      >
        {screen?.back && (
          <Phone
            src={screen.back}
            style={{ animationDelay: "350ms" }}
            className="absolute start-0 bottom-4 w-44 origin-bottom transform-[perspective(1000px)_rotateY(-18deg)_rotateX(6deg)_rotateZ(3deg)] animate-peek sm:w-52 lg:w-60"
          />
        )}
        {screen && (
          <Phone
            src={screen.front}
            className={cn(
              "relative w-56 origin-bottom transform-[perspective(1000px)_rotateY(-18deg)_rotateX(6deg)_rotateZ(3deg)] animate-rise sm:w-64 lg:w-76",
              screen.back && "ms-20",
            )}
          />
        )}
      </div>
    </div>
  );
}
