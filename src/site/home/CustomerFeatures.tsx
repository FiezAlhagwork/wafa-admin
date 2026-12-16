"use client";

import {
  BellSimpleSlash,
  CaretRight,
  DeviceMobile,
  MagnifyingGlass,
  QrCode,
  ShieldCheck,
  User,
  type Icon,
} from "@phosphor-icons/react";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { ctaButton } from "./styles";
import handAccount from "./screens/hand-customer-account.webp";
import handLogin from "./screens/hand-customer-login.webp";
import handQr from "./screens/hand-customer-qr.webp";
import handDirectory from "./screens/hand-directory.webp";

type Item = { title: string; text: string };

/**
 * One icon and one photo per item, in the same order as home.features.customers.items: a hand holding the phone
 * with that screen from the customer app. The names, numbers and QR code in them are samples, not real data.
 */
const icons: Icon[] = [DeviceMobile, QrCode, MagnifyingGlass, BellSimpleSlash];
const photos: StaticImageData[] = [handLogin, handQr, handDirectory, handAccount];

/** Focus ring for the pills on the amber panel: a navy ring, with the gap in the panel's amber. */
const focusRingOnAmber =
  "outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-amber";

/** How long each point stays before the next one shows on its own. */
const SLIDE_MS = 6000;

/**
 * The customers panel: a bold amber panel with a big headline and the four points as navy pills. The chosen pill
 * turns white, its explanation shows under the pills, and the hand-held phone shows its screen. The points turn
 * on their own every 6 seconds; they hold while the pointer or focus is inside the panel or it is off screen, and
 * never turn on their own with reduced motion.
 */
export function CustomerFeatures({
  items,
  title,
  headline,
  note,
  next,
}: {
  items: Item[];
  title: string;
  headline: string;
  note: string;
  /** "التالي: {title}": the button that turns to the next point, as on the merchants panel. */
  next: string;
}) {
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const held = hovered || focused || !onScreen;
  const current = items[selected] ?? items[0];
  const photo = photos[selected] ?? photos[0];
  const nextIndex = (selected + 1) % items.length;

  useEffect(() => {
    const node = panelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry?.isIntersecting ?? false), {
      threshold: 0.4,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (held || items.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setSelected((index) => (index + 1) % items.length), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [selected, held, items.length]);

  return (
    <div
      ref={panelRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
      data-reveal="start"
      className="relative isolate grid gap-10 overflow-hidden rounded-3xl bg-amber px-7 pt-10 text-ink sm:px-12 sm:pt-14 lg:grid-cols-[1fr_auto] lg:gap-12 lg:px-16"
    >
      <div className="flex flex-col gap-6 lg:pb-16">
        <h3 className="flex items-center gap-2 text-base font-bold">
          <User aria-hidden weight="duotone" className="size-5" />
          {title}
        </h3>
        <p className="max-w-xl text-4xl leading-tight font-black text-balance sm:text-5xl lg:text-6xl">{headline}</p>

        <div className="flex max-w-xl flex-wrap gap-2.5">
          {items.map((item, index) => {
            const ItemIcon = icons[index] ?? QrCode;
            const active = index === selected;
            return (
              <button
                key={index}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(index)}
                className={cn(
                  "flex items-center gap-2 rounded-full px-5 py-3 text-base font-bold transition-colors duration-300",
                  active ? "bg-neutral-0 text-ink shadow-card" : "bg-ink text-neutral-0 hover:bg-neutral-800",
                  focusRingOnAmber,
                )}
              >
                <ItemIcon aria-hidden weight="fill" className={cn("size-5", active ? "text-brand" : "text-amber")} />
                {item.title}
              </button>
            );
          })}
        </div>

        {/* The chosen point's explanation. */}
        <p
          key={selected}
          aria-live={held ? "polite" : "off"}
          className="min-h-14 max-w-xl animate-enter text-lg leading-8 text-ink/85"
        >
          {current?.text}
        </p>

        {/* Says the pills turn the phone's screen, like the merchants panel's button */}
        {items.length > 1 && (
          <button
            type="button"
            onClick={() => setSelected(nextIndex)}
            // The site's button, white on the amber panel (the points are navy), so it stands out from both
            className={ctaButton("plain", cn("h-11 self-start px-4 text-sm", focusRingOnAmber))}
          >
            {next.replace("{title}", items[nextIndex]?.title ?? "")}
            <CaretRight aria-hidden weight="bold" className="size-4 rtl:-scale-x-100" />
          </button>
        )}

        <p className="flex items-center gap-2 border-t border-ink/15 pt-5">
          <ShieldCheck aria-hidden weight="fill" className="size-5 shrink-0" />
          {note}
        </p>
      </div>

      {/* The hand-held phone rises from a navy circle on the other side, clipped by the panel's bottom edge. */}
      <div className="relative mx-auto self-end">
        <span
          aria-hidden
          className="absolute start-1/2 -bottom-28 -z-10 size-104 rounded-full bg-ink ltr:-translate-x-1/2 rtl:translate-x-1/2"
        />
        {photo && (
          <Image
            key={`photo-${selected}`}
            src={photo}
            alt=""
            aria-hidden
            sizes="(min-width: 1024px) 22rem, 18rem"
            className="block w-72 animate-rise sm:w-80 lg:w-88"
          />
        )}
      </div>
    </div>
  );
}
