import { DownloadSimple } from "@phosphor-icons/react/ssr";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { AutoHideHeader } from "./AutoHideHeader";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { siteNav } from "./site-nav";
import { focusRingOnBlue } from "./styles";

/** Cuts a half-circle notch from each side of the header, like the punched edge of a stamp card. */
const ticketMask = {
  maskImage:
    "radial-gradient(circle at 0 50%, transparent 10px, black 10.5px), radial-gradient(circle at 100% 50%, transparent 10px, black 10.5px)",
  WebkitMaskImage:
    "radial-gradient(circle at 0 50%, transparent 10px, black 10.5px), radial-gradient(circle at 100% 50%, transparent 10px, black 10.5px)",
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
} as const;

type SiteHeaderProps = {
  /** Path of the current page without the locale prefix, so the switch keeps the reader on the same page. */
  pathname: string;
};

export async function SiteHeader({ pathname }: SiteHeaderProps) {
  const t = await getTranslations("site");
  const locale = (await getLocale()) as Locale;
  const otherLocale: Locale = locale === "ar" ? "en" : "ar";

  const links = siteNav.map((section) => ({ section, label: t(`nav.${section}`) }));

  return (
    // The header floats: a brand-blue stamp card (white logo and links) the width of the content, a little below the top edge.
    // The page stays visible around it and scrolls behind it, so only the box takes clicks.
    // It slides away while scrolling down and comes back on the way up (AutoHideHeader).
    <AutoHideHeader className="pointer-events-none sticky top-0 z-20 px-3 pt-3 sm:px-6 sm:pt-5 print:static print:p-0">
      <a
        href="#content"
        className="sr-only rounded-md bg-brand px-3 py-2 text-sm text-brand-on focus:not-sr-only focus:absolute focus:start-4 focus:top-3"
      >
        {t("skipToContent")}
      </a>
      <div className="pointer-events-auto relative mx-auto max-w-6xl">
        {/*
          The header is drawn as a stamp card: a brand-blue ticket with a half-circle notch cut from each side.
          The notches are real holes (a mask), so whatever scrolls behind shows through them. The mask sits on
          this background layer only, so the mobile menu below the box isn't clipped.
        */}
        <span aria-hidden className="absolute inset-0 drop-shadow-lg print:hidden">
          <span className="absolute inset-0 rounded-2xl bg-brand" style={ticketMask} />
        </span>

        <div className="relative flex h-20 items-stretch text-neutral-0 print:text-fg">
          {/*
            The transparent logo, painted with two masks of the same image: all of it white, then the two dots
            (the bottom-left corner of the image, which the clip cuts out) amber on top.
          */}
          <div className="flex items-center border-e-2 border-dashed border-neutral-0/25 ps-6 pe-5 sm:ps-8 sm:pe-7 print:border-0">
            <Link href="/" aria-label={t("brand")} className={cn("flex shrink-0 items-center rounded-2xl", focusRingOnBlue)}>
              <span aria-hidden className="relative block size-11 sm:size-12">
                <span
                  className="absolute inset-0 bg-neutral-0 mask-contain mask-center mask-no-repeat print:bg-brand"
                  style={{ maskImage: "url(/brand/wafa-logo.png)", WebkitMaskImage: "url(/brand/wafa-logo.png)" }}
                />
                <span
                  className="absolute inset-0 bg-amber mask-contain mask-center mask-no-repeat print:bg-brand"
                  style={{
                    maskImage: "url(/brand/wafa-logo.png)",
                    WebkitMaskImage: "url(/brand/wafa-logo.png)",
                    clipPath: "inset(80% 64% 0 0)",
                  }}
                />
              </span>
            </Link>
          </div>

          <nav aria-label={t("nav.label")} className="hidden flex-1 items-center justify-center gap-1 lg:flex print:hidden">
            <NavLinks links={links} variant="bar" />
          </nav>

          <div className="ms-auto flex items-center gap-2 ps-4 pe-5 sm:gap-3 sm:pe-7 lg:ms-0 lg:border-s-2 lg:border-dashed lg:border-neutral-0/25 lg:ps-7 print:hidden">
            <Link
              href={pathname}
              locale={otherLocale}
              lang={otherLocale}
              aria-label={t("switchLocaleLabel")}
              className={cn(
                "inline-flex h-11 items-center rounded-full border border-neutral-0/30 px-4 text-base font-medium text-neutral-0 transition-colors hover:border-neutral-0/60",
                focusRingOnBlue,
              )}
            >
              {t("switchLocale")}
            </Link>
            {/* The page's one action, always at hand. On phones the hero's own button is right there. */}
            <Link
              href={{ pathname: "/", hash: "download" }}
              className={cn(
                "hidden h-11 items-center gap-2 rounded-xl bg-amber px-4 font-bold text-ink transition-colors hover:bg-amber/90 active:translate-y-px sm:inline-flex",
                focusRingOnBlue,
              )}
            >
              <DownloadSimple aria-hidden weight="bold" className="size-5" />
              {t("nav.download")}
            </Link>
            <div className="lg:hidden">
              <MobileMenu
                links={links}
                navLabel={t("nav.label")}
                openLabel={t("nav.openMenu")}
                closeLabel={t("nav.closeMenu")}
              />
            </div>
          </div>
        </div>
      </div>
    </AutoHideHeader>
  );
}
