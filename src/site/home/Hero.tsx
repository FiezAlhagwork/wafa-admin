import { AppleLogo, ArrowRight, CheckCircle, GooglePlayLogo, WhatsappLogo } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import { focusRing } from "@/components/ui/styles";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { policy } from "@/site/legal/policy-config";
import heroApp from "./hero-app.webp";
import { StampsBackdrop } from "./StampsBackdrop";
import { ctaButton } from "./styles";

/**
 * The text lines come in one after another on first load, then the phone (see hero-enter in globals.css). `step` is
 * the line's place in the row, for the even steps it comes in with after a language switch.
 */
const enterDelay = (ms: number, step: number) => ({ "--enter-delay": `${ms}ms`, "--enter-step": step }) as CSSProperties;

export async function Hero() {
  const t = await getTranslations("home.hero");
  // The same contact number as the privacy policy, in the digits-only form wa.me expects
  const whatsapp = policy.phone.replace(/[^\d]/g, "");

  return (
    // id="home": the header's first link, marked as current while the hero is on screen
    <section id="home" className="relative scroll-mt-28 overflow-hidden border-b border-border bg-bg">
      <StampsBackdrop variant="hero" />
      <div className="relative mx-auto grid max-w-6xl items-end gap-8 px-4 pt-8 sm:gap-12 sm:px-6 sm:pt-16 lg:pt-10 lg:grid-cols-[7fr_5fr] lg:gap-12">
        <div className="flex flex-col items-start self-center sm:pb-4 lg:pb-10">
          <h1 className="hero-enter w-fit text-4xl leading-tight font-black text-fg sm:text-5xl" style={enterDelay(80, 0)}>
            {t("title")}
            <svg
              aria-hidden
              viewBox="0 0 200 12"
              preserveAspectRatio="none"
              className="mt-3 block h-3 w-full max-w-96 fill-none stroke-amber stroke-[4]"
            >
              <path
                d="M2 8 Q12 1 22 7 T42 7 T62 7 T82 7 T102 7 T122 7 T142 7 T162 7 T182 7 T198 7"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </h1>
          <p className="hero-enter mt-4 max-w-xl leading-7 text-fg-muted sm:mt-6 sm:text-lg sm:leading-8" style={enterDelay(150, 1)}>
            {t("lead")}
          </p>

          {/*
            The page speaks to merchants, so its main action is theirs: a WhatsApp chat to join (the merchant app
            isn't on the stores). How it works is a lighter link beside it.
          */}
          <div className="hero-enter mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 sm:mt-8 sm:gap-x-6" style={enterDelay(300, 2)}>
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(t("joinMessage"))}`}
                target="_blank"
                rel="noopener noreferrer"
                className={ctaButton("accent", "h-12 px-5 text-base sm:h-14 sm:px-8 sm:text-lg")}
              >
                <WhatsappLogo aria-hidden weight="fill" />
                {t("joinCta")}
              </a>
            )}
            <Link
              href={{ pathname: "/", hash: "how" }}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-lg font-bold text-brand underline-offset-4 hover:underline sm:text-lg",
                focusRing,
              )}
            >
              {t("howCta")}
              <ArrowRight aria-hidden weight="bold" className="size-5 rtl:-scale-x-100" />
            </Link>
          </div>

          <ul className="hero-enter mt-5 flex flex-col gap-y-1.5 text-fg sm:mt-6 sm:flex-row sm:flex-wrap sm:gap-x-5 sm:gap-y-2" style={enterDelay(400, 3)}>
            {(t.raw("points") as string[]).map((point) => (
              <li key={point} className="inline-flex items-center gap-1.5">
                <CheckCircle aria-hidden weight="fill" className="size-5 text-success" />
                {point}
              </li>
            ))}
          </ul>

          {/* Where the customer app is. Not links yet: the store addresses aren't known. */}
          <div className="hero-enter mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 sm:mt-8" style={enterDelay(500, 4)}>
            <span className="basis-full text-fg-muted sm:basis-auto">{t("stores")}</span>
            <span
              className="inline-flex items-center gap-2 rounded-lg bg-ink px-3 py-2 text-sm font-medium text-neutral-0"
              dir="ltr"
            >
              <GooglePlayLogo aria-hidden weight="fill" className="size-5" />
              Google Play
            </span>
            <span
              className="inline-flex items-center gap-2 rounded-lg bg-ink px-3 py-2 text-sm font-medium text-neutral-0"
              dir="ltr"
            >
              <AppleLogo aria-hidden weight="fill" className="size-5" />
              App Store
            </span>
          </div>
        </div>

        {/*
          A hand holding the customer app on its card list. The photo is cut off at the wrist, so it stands on
          the section's bottom edge (no bottom padding on this side) and comes in last, after the text.
        */}
        {/* On wide screens its size follows the window's height, so the whole hero fits under the header. */}
        {/* The wrapper comes in on load; the photo inside sways gently, pivoting on the wrist (hero-phone-sway). */}
        <div className="hero-enter mx-auto -mb-4 w-60 sm:w-72 lg:w-[clamp(14rem,(100svh-10.5rem)*0.6,22rem)]" style={enterDelay(600, 5)}>
          <Image
            src={heroApp}
            alt=""
            preload
            sizes="(min-width: 1024px) 22rem, (min-width: 640px) 18rem, 15rem"
            className="hero-phone-sway w-full"
          />
        </div>
      </div>
    </section>
  );
}
