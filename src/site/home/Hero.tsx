import { AppleLogo, DownloadSimple, GooglePlayLogo } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import type { CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import { HeroShowcase, type ShowcaseCard } from "./HeroShowcase";
import { StampsBackdrop } from "./StampsBackdrop";
import { ctaButton } from "./styles";

type CardText = {
  key: string;
  label: string;
  shop: string;
  type: string;
  total: number;
  filled: number;
};

export async function Hero() {
  const t = await getTranslations("home.hero");

  // The picker swaps cards in the browser, so each card's text is built here and passed down ready.
  const cards: ShowcaseCard[] = (t.raw("cards") as CardText[]).map((card) => ({
    key: card.key,
    label: card.label,
    shop: card.shop,
    subtitle: `${card.label} · ${t("card.city")}`,
    name: card.type,
    total: card.total,
    filled: card.filled,
    of: t("card.of", { total: card.total }),
    pill: t("card.pill", { count: card.total - card.filled }),
    ariaLabel: t("card.label", { shop: card.shop, filled: card.filled, total: card.total }),
  }));

  return (
    // id="home": the header's first link, marked as current while the hero is on screen
    <section id="home" className="relative scroll-mt-28 overflow-hidden border-b border-border bg-bg">
      <StampsBackdrop variant="hero" />
      <HeroShowcase
        cards={cards}
        pickerLabel={t("pickerLabel")}
        giftLabel={t("card.gift")}
        intro={
          <>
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
            <p className="hero-enter mt-6 max-w-xl text-lg leading-8 text-fg-muted" style={{ "--enter-delay": "150ms" } as CSSProperties}>
              {t("lead")}
            </p>
          </>
        }
        actions={
          <>
            <div className="hero-enter mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row" style={{ "--enter-delay": "450ms" } as CSSProperties}>
              <Link href={{ pathname: "/", hash: "download" }} className={ctaButton("accent")}>
                <DownloadSimple aria-hidden weight="bold" />
                {t("downloadCta")}
              </Link>
              <Link href={{ pathname: "/", hash: "how" }} className={ctaButton("plain")}>
                {t("howCta")}
              </Link>
            </div>

            <p className="hero-enter mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-fg-muted" style={{ "--enter-delay": "600ms" } as CSSProperties}>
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
          </>
        }
      />
    </section>
  );
}
