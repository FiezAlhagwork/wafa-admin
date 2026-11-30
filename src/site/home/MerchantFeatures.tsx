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
import handDirectory from "./screens/hand-directory.webp";
import handBirthday from "./screens/hand-merchant-birthday.webp";
import handCampaign from "./screens/hand-merchant-campaign.webp";
import handCard from "./screens/hand-merchant-card.webp";
import handScan from "./screens/hand-merchant-scan.webp";
import handStats from "./screens/hand-merchant-stats.webp";

type Item = { title: string; text: string; points?: string[] };

/** One icon per item, in the same order as home.features.merchants.items. */
const icons: Icon[] = [Palette, QrCode, Megaphone, Cake, ChartLineUp, Storefront];

/**
 * One photo per item, in the same order: a hand holding the phone with that feature's screen from the merchant app
 * (the hero's photo, with the screen swapped). The scan photo is wider: the customer's phone with their code stands
 * beside the merchant's scanner. The names and numbers in the screens are samples, not live data.
 */
const photos: { src: StaticImageData; wide?: boolean }[] = [
  { src: handCard },
  { src: handScan, wide: true },
  { src: handCampaign },
  { src: handBirthday },
  { src: handStats },
  { src: handDirectory },
];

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
  const photo = photos[selected] ?? photos[0];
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
        "relative isolate grid grid-cols-1 gap-8 rounded-3xl bg-brand px-7 pt-9 text-neutral-0 sm:mt-36 sm:grid-cols-[auto_1fr] sm:px-9 sm:pt-11 lg:gap-16 lg:px-16 lg:pt-14",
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
        {/* Every feature's text takes the same cell (only the current one shows), so the panel keeps one height. */}
        <div className="grid">
          {items.map((item, index) => (
            <FeatureText key={index} item={item} icon={icons[index] ?? Palette} className="invisible" hidden />
          ))}
          <div key={selected} aria-live={held ? "polite" : "off"} className="animate-enter [grid-area:1/1]">
            <FeatureText item={current} icon={icons[selected] ?? Palette} />
          </div>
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
                className={cn("grid h-11 place-items-center rounded-full px-2 sm:h-6 sm:px-0.75", focusRingOnBlue)}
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
              "ms-auto inline-flex min-h-11 items-center gap-2 rounded-full border border-neutral-0/30 bg-neutral-0/6 px-4 py-2 text-sm font-bold whitespace-nowrap transition-colors hover:bg-neutral-0/12",
              focusRingOnBlue,
            )}
          >
            {labels.next.replace("{title}", items[nextIndex]?.title ?? "")}
            <CaretRight aria-hidden weight="bold" className="size-4 rtl:-scale-x-100" />
          </button>
        </div>
      </div>

      {/*
        The hand and phone stand on the panel's bottom edge on the start side (the right in Arabic), the phone coming
        out over the panel's top edge. On small screens they sit under the text, inside the panel.
      */}
      {/*
        The photo rises up from the panel's bottom edge, which clips it on the way (only at the bottom).
        On phones its box has one height for every photo, so the page doesn't jump when the feature changes.
      */}
      {photo && (
        <div
          key={`photo-${selected}`}
          className={cn(
            "mx-auto flex h-105 max-w-full items-end self-end sm:block sm:h-auto [clip-path:inset(-100rem_-100rem_0_-100rem)] sm:order-first sm:-mt-32",
            photo.wide ? "w-93 sm:w-104 sm:max-w-none lg:w-122" : "w-64 sm:w-72 lg:w-84",
          )}
        >
          <Image
            src={photo.src}
            alt=""
            aria-hidden
            sizes={photo.wide ? "(min-width: 1024px) 31rem, 26rem" : "(min-width: 1024px) 21rem, 18rem"}
            className="block w-full animate-rise"
          />
        </div>
      )}
    </div>
  );
}

/** A feature's icon, title, text and points. A `hidden` one only takes up its space. */
function FeatureText({ item, icon: FeatureIcon, className, hidden }: { item: Item; icon: Icon; className?: string; hidden?: boolean }) {
  return (
    <div aria-hidden={hidden} className={cn("flex flex-col items-start gap-4 [grid-area:1/1]", className)}>
      <span className="grid size-14 place-items-center rounded-full bg-amber text-ink">
        <FeatureIcon aria-hidden weight="fill" className="size-7" />
      </span>
      <h4 className="text-2xl font-bold lg:text-3xl">
        {item.title}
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
      <p className="max-w-md text-lg leading-8 text-neutral-0/80">{item.text}</p>
      {item.points && (
        <ul className="mt-1 grid gap-2.5">
          {item.points.map((point) => (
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
  );
}
