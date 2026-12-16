import { Storefront } from "@phosphor-icons/react/ssr";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { policy } from "@/site/legal/policy-config";
import { AutoHideHeader } from "./AutoHideHeader";
import { BrandMark } from "./BrandMark";
import { LocaleSwitch } from "./LocaleSwitch";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { siteNav } from "./site-nav";
import { focusRingOnBlue } from "./styles";

type SiteHeaderProps = {
  /** Path of the current page without the locale prefix, so the switch keeps the reader on the same page. */
  pathname: string;
};

export async function SiteHeader({ pathname }: SiteHeaderProps) {
  const t = await getTranslations("site");
  const locale = (await getLocale()) as Locale;
  const otherLocale: Locale = locale === "ar" ? "en" : "ar";

  const links = siteNav.map((section) => ({ section, label: t(`nav.${section}`) }));

  // The same contact number as the privacy policy, in the digits-only form wa.me expects
  const whatsapp = policy.phone.replace(/[^\d]/g, "");

  return (
    // The header floats a little below the top edge as one brand-blue pill: the logo in a white circle at the
    // start, the section links in the middle, and the download button as an amber pill at the end.
    // The page stays visible around it and scrolls behind it, so only the pill takes clicks.
    // It slides away while scrolling down and comes back on the way up (AutoHideHeader).
    <AutoHideHeader className="pointer-events-none sticky top-0 z-20 px-3 pt-3 sm:px-6 sm:pt-5 print:static print:p-0">
      <a
        href="#content"
        className="sr-only rounded-md bg-brand px-3 py-2 text-sm text-brand-on focus:not-sr-only focus:absolute focus:start-4 focus:top-3"
      >
        {t("skipToContent")}
      </a>
      <div className="pointer-events-auto relative mx-auto flex max-w-5xl items-center gap-2 rounded-full bg-brand p-2 text-neutral-0 shadow-popup sm:gap-4 print:bg-transparent print:shadow-none">
        {/* The logo in a white circle (BrandMark) */}
        <Link
          href="/"
          aria-label={t("brand")}
          className={cn("grid size-12 shrink-0 place-items-center rounded-full bg-neutral-0 sm:size-14", focusRingOnBlue)}
        >
          <BrandMark className="size-8 sm:size-9" />
        </Link>

        <nav aria-label={t("nav.label")} className="hidden flex-1 items-center justify-center gap-1 lg:flex print:hidden">
          <NavLinks links={links} variant="bar" />
        </nav>

        <div className="ms-auto flex items-center gap-1 sm:gap-3 lg:ms-0 print:hidden">
          {/* On small screens the language is in the menu. */}
          <div className="hidden lg:block">
            <LocaleSwitch
              pathname={pathname}
              locale={otherLocale}
              label={t("switchLocale")}
              ariaLabel={t("switchLocaleLabel")}
            />
          </div>
          {/* The page's one action, always at hand: joining the waiting list (the merchant app isn't out yet).
              On phones the hero's own button is right there. */}
          <Link
            href={{ pathname: "/", hash: "waitlist" }}
            className={cn(
              "hidden h-12 items-center gap-2 rounded-full bg-amber px-6 font-bold text-ink transition-colors hover:bg-amber-hover active:translate-y-px sm:inline-flex sm:h-14",
              focusRingOnBlue,
            )}
          >
            <Storefront aria-hidden weight="bold" className="size-5" />
            {t("nav.register")}
          </Link>
          <div className="lg:hidden">
            <MobileMenu
              links={links}
              navLabel={t("nav.label")}
              openLabel={t("nav.openMenu")}
              closeLabel={t("nav.closeMenu")}
              localeSwitch={{ pathname, locale: otherLocale, label: t("switchLocale"), ariaLabel: t("switchLocaleLabel") }}
              contact={whatsapp ? { href: `https://wa.me/${whatsapp}`, label: t("nav.contact") } : undefined}
            />
          </div>
        </div>
      </div>
    </AutoHideHeader>
  );
}
