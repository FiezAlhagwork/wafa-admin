"use client";

import {
  BellRinging,
  CaretRight,
  Cake,
  Cards,
  ChartLineUp,
  CheckCircle,
  Coffee,
  Gift,
  MapPin,
  Pause,
  Play,
  Megaphone,
  Palette,
  QrCode,
  Star,
  Storefront,
  Timer,
  Users,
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

type Chip = { label: string; value: string };
type Item = { title: string; text: string; chips?: Chip[] };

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

/** The icons of the two cards that pop out of each screen, in the same order as the items. */
const chipIcons: [Icon, Icon][] = [
  [Coffee, Gift],
  [CheckCircle, Timer],
  [BellRinging, Users],
  [Cake, Gift],
  [Star, Users],
  [MapPin, Cards],
];

/**
 * A number that counts up from 0 when it appears ("+18" counts too). Anything else, or reduced motion, shows as is.
 * It writes to the DOM directly, so the server and the first render already show the final value.
 */
function CountUp({ value, delay = 0 }: { value: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    const match = /^(\+?)(\d+)$/.exec(value);
    if (!node || !match || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sign = match[1] ?? "";
    const target = Number(match[2]);
    const start = performance.now() + delay;
    let frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(Math.max((now - start) / 900, 0), 1);
      const eased = 1 - (1 - progress) ** 3;
      node.textContent = `${sign}${Math.round(target * eased)}`;
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, delay]);

  return (
    <span ref={ref} dir={/^\+?\d+$/.test(value) ? "ltr" : undefined}>
      {value}
    </span>
  );
}

/** A small card popping out of the phone with the key detail of its screen. */
function PopChip({
  chip,
  icon: ChipIcon,
  accent,
  delay,
  className,
}: {
  chip: Chip;
  icon: Icon;
  accent?: boolean;
  delay: number;
  className?: string;
}) {
  return (
    <span style={{ animationDelay: `${delay}ms` }} className={cn("absolute z-20 origin-center animate-pop", className)}>
      <span
        className={cn(
          "flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 whitespace-nowrap text-ink shadow-2xl",
          accent ? "bg-amber" : "bg-neutral-0",
        )}
      >
        <span
          className={cn("grid size-9 shrink-0 place-items-center rounded-xl", accent ? "bg-neutral-0" : "bg-amber-soft")}
        >
          <ChipIcon weight="fill" className="size-5 text-brand" />
        </span>
        <span className="block text-start">
          <span className={cn("block text-xs", accent ? "text-ink" : "text-fg-muted")}>{chip.label}</span>
          <span
            className={cn(
              "block leading-tight",
              /^\+?\d+$/.test(chip.value) ? "text-xl font-black" : "text-base font-bold",
            )}
          >
            <CountUp value={chip.value} delay={delay} />
          </span>
        </span>
      </span>
    </span>
  );
}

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

/** One panel for the merchant features, one at a time: the segments and the next button move between them. */
type Labels = { next: string; pause: string; play: string };

export function MerchantFeatures({ items, labels }: { items: Item[]; labels: Labels }) {
  const [selected, setSelected] = useState(0);
  // The panel turns to the next feature on its own; it holds while the pointer or focus is inside it, while it
  // is off screen, or after the visitor pauses it. With reduced motion it never turns on its own.
  const [stopped, setStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const held = stopped || hovered || focused || !onScreen;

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
        "relative isolate grid gap-8 overflow-hidden rounded-3xl bg-brand px-7 pt-9 text-neutral-0 sm:grid-cols-[1fr_auto] sm:px-9 sm:pt-11 lg:gap-16 lg:px-16 lg:pt-14",
        // Faint dots, like the grid on a sheet of stamps.
        "bg-[radial-gradient(color-mix(in_oklab,var(--color-neutral-0)_9%,transparent)_1.6px,transparent_1.7px)] bg-size-[22px_22px]",
      )}
    >
      {/* The feature's number, big and faint in the corner. */}
      <span
        key={`number-${selected}`}
        aria-hidden
        className="pointer-events-none absolute start-5 -bottom-8 -z-10 animate-enter text-[11rem] leading-none font-black text-neutral-0/6 select-none"
      >
        {String(selected + 1).padStart(2, "0")}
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
            <button
              type="button"
              aria-label={stopped ? labels.play : labels.pause}
              onClick={() => setStopped(!stopped)}
              className={cn(
                "ms-2 grid size-8 place-items-center rounded-full text-neutral-0/80 transition-colors hover:bg-neutral-0/12 hover:text-neutral-0",
                focusRingOnBlue,
              )}
            >
              {stopped ? (
                <Play aria-hidden weight="fill" className="size-4" />
              ) : (
                <Pause aria-hidden weight="fill" className="size-4" />
              )}
            </button>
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

      <div key={`screen-${selected}`} aria-hidden className="relative isolate mx-auto flex items-end self-end">
        {screen?.back && (
          <Phone
            src={screen.back}
            style={{ animationDelay: "350ms" }}
            className="absolute start-0 bottom-0 w-48 origin-bottom animate-peek -rotate-6 rtl:rotate-6 sm:w-52 lg:w-56"
          />
        )}
        {screen && (
          <Phone
            src={screen.front}
            className={cn("relative w-56 origin-bottom animate-rise sm:w-62 lg:w-68", screen.back && "ms-20")}
          />
        )}
        {current.chips?.[0] && (
          <PopChip
            chip={current.chips[0]}
            icon={chipIcons[selected]?.[0] ?? Star}
            delay={650}
            className="-start-4 top-24 rotate-3 sm:-start-8"
          />
        )}
        {current.chips?.[1] && (
          <PopChip
            chip={current.chips[1]}
            icon={chipIcons[selected]?.[1] ?? Star}
            accent
            delay={850}
            className="-end-2 bottom-16 -rotate-4 sm:-end-4"
          />
        )}
      </div>
    </div>
  );
}
