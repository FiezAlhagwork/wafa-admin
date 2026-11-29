import { DownloadSimple } from "@phosphor-icons/react/ssr";
import { getLocale, getTranslations } from "next-intl/server";
import { focusRing } from "@/components/ui/styles";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { AutoHideHeader } from "./AutoHideHeader";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { siteNav } from "./site-nav";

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
    // An open header with no box: the logo, the section links as a row of tabs, and the download button.
    // It slides away while scrolling down and comes back on the way up (AutoHideHeader), and once the page
    // has moved it takes a frosted paper background so it stays readable over the sections.
    <AutoHideHeader className="sticky top-0 z-20 border-b border-transparent px-4 sm:px-6 data-scrolled:border-border data-scrolled:bg-bg/85 data-scrolled:backdrop-blur-md print:static print:p-0">
      <a
        href="#content"
        className="sr-only rounded-md bg-brand px-3 py-2 text-sm text-brand-on focus:not-sr-only focus:absolute focus:start-4 focus:top-3"
      >
        {t("skipToContent")}
      </a>
      <div className="relative mx-auto flex h-20 max-w-6xl items-center gap-6">
        {/*
          The transparent logo, painted with two masks of the same image: all of it brand blue, then the two dots
          (the bottom-left corner of the image, which the clip cuts out) amber on top.
        */}
        <Link href="/" aria-label={t("brand")} className={cn("flex shrink-0 items-center rounded-xl", focusRing)}>
          <span aria-hidden className="relative block size-11 sm:size-12">
            <span
              className="absolute inset-0 bg-brand mask-contain mask-center mask-no-repeat"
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

        <nav aria-label={t("nav.label")} className="hidden items-center gap-1 lg:flex print:hidden">
          <NavLinks links={links} variant="bar" />
        </nav>

        <div className="ms-auto flex items-center gap-2 sm:gap-4 print:hidden">
          <Link
            href={pathname}
            locale={otherLocale}
            lang={otherLocale}
            aria-label={t("switchLocaleLabel")}
            className={cn(
              "inline-flex h-11 items-center rounded-lg px-2 font-medium text-fg-muted transition-colors hover:text-fg",
              focusRing,
            )}
          >
            {t("switchLocale")}
          </Link>
          {/* The page's one action, always at hand. On phones the hero's own button is right there. */}
          <Link
            href={{ pathname: "/", hash: "download" }}
            className={cn(
              "hidden h-11 items-center gap-2 rounded-full bg-brand px-5 font-bold text-brand-on transition-colors hover:bg-brand-hover active:translate-y-px sm:inline-flex",
              focusRing,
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
    </AutoHideHeader>
  );
}
