import { AppleLogo, DownloadSimple, GooglePlayLogo } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import heroApp from "./hero-app.webp";
import { StampsBackdrop } from "./StampsBackdrop";
import { ctaButton } from "./styles";

/** The text lines come in one after another on first load, then the phone (see hero-enter in globals.css). */
const enterDelay = (ms: number) => ({ "--enter-delay": `${ms}ms` }) as CSSProperties;

export async function Hero() {
  const t = await getTranslations("home.hero");

  return (
    // id="home": the header's first link, marked as current while the hero is on screen
    <section id="home" className="relative scroll-mt-28 overflow-hidden border-b border-border bg-bg">
      <StampsBackdrop variant="hero" />
      <div className="relative mx-auto grid max-w-6xl items-end gap-12 px-4 pt-20 sm:px-6 sm:pt-28 lg:grid-cols-[7fr_5fr] lg:gap-12">
        <div className="flex flex-col items-start self-center pb-4 lg:pb-28">
          <h1 className="hero-enter text-4xl leading-tight font-black text-fg sm:text-5xl lg:text-6xl">
            {t("title")}
            <svg
              aria-hidden
              viewBox="0 0 200 12"
              preserveAspectRatio="none"
              className="mt-3 block h-3 w-48 fill-none stroke-amber stroke-[4] sm:w-64 lg:w-80"
            >
              <path
                d="M2 8 Q12 1 22 7 T42 7 T62 7 T82 7 T102 7 T122 7 T142 7 T162 7 T182 7 T198 7"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </h1>
          <p className="hero-enter mt-6 max-w-xl text-lg leading-8 text-fg-muted" style={enterDelay(150)}>
            {t("lead")}
          </p>

          <div className="hero-enter mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row" style={enterDelay(300)}>
            <Link href={{ pathname: "/", hash: "download" }} className={ctaButton("accent")}>
              <DownloadSimple aria-hidden weight="bold" />
              {t("downloadCta")}
            </Link>
            <Link href={{ pathname: "/", hash: "how" }} className={ctaButton("plain")}>
              {t("howCta")}
            </Link>
          </div>

          <p
            className="hero-enter mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-fg-muted"
            style={enterDelay(450)}
          >
            <span>{t("stores")}</span>
            <span className="inline-flex items-center gap-2 text-fg" dir="ltr">
              <GooglePlayLogo aria-hidden weight="fill" className="size-5" />
              Google Play
            </span>
            <span className="inline-flex items-center gap-2 text-fg" dir="ltr">
              <AppleLogo aria-hidden weight="fill" className="size-5" />
              App Store
            </span>
          </p>
        </div>

        {/*
          A hand holding the customer app on its card list. The photo is cut off at the wrist, so it stands on
          the section's bottom edge (no bottom padding on this side) and comes in last, after the text.
        */}
        {/* The wrapper comes in on load; the photo inside sways gently, pivoting on the wrist (hero-phone-sway). */}
        <div className="hero-enter mx-auto -mb-4 w-72 sm:w-88 lg:w-96" style={enterDelay(600)}>
          <Image
            src={heroApp}
            alt=""
            preload
            sizes="(min-width: 1024px) 24rem, (min-width: 640px) 22rem, 18rem"
            className="hero-phone-sway w-full"
          />
        </div>
      </div>
    </section>
  );
}
