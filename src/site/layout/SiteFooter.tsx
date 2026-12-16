import { WhatsappLogo } from "@phosphor-icons/react/ssr";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { StampsBackdrop } from "@/site/home/StampsBackdrop";
import { dotsOnBrand } from "@/site/home/styles";
import { policy } from "@/site/legal/policy-config";
import { BackToTop } from "./BackToTop";
import { BrandMark } from "./BrandMark";
import { LocaleSwitch } from "./LocaleSwitch";
import { siteNav } from "./site-nav";
import { StoreBadges } from "./StoreBadges";
import { focusRingOnBlue } from "./styles";

/** Light links on the blue footer that turn amber on hover. */
const linkClass = cn(
  "inline-flex min-h-10 items-center rounded text-neutral-0/75 transition-colors hover:text-amber",
  focusRingOnBlue,
);

type SiteFooterProps = {
  /** Path of the current page without the locale prefix, so the language switch keeps the reader on the same page. */
  pathname: string;
};

/**
 * The brand-blue footer: the logo and the hero's line with where the customer app is, the section links, the legal
 * pages and the contact accounts; under a dashed line the rights and the language switch.
 */
export async function SiteFooter({ pathname }: SiteFooterProps) {
  const [t, nav, hero, locale] = await Promise.all([
    getTranslations("site.footer"),
    getTranslations("site"),
    getTranslations("home.hero"),
    getLocale() as Promise<Locale>,
  ]);
  const otherLocale: Locale = locale === "ar" ? "en" : "ar";
  // The same contact number as the privacy policy, in the digits-only form wa.me expects. The only account there is.
  const whatsapp = policy.phone.replace(/[^\d]/g, "");

  const columns = [
    {
      title: t("siteTitle"),
      links: siteNav.map((section) => (
        <Link key={section} href={{ pathname: "/", hash: section }} className={linkClass}>
          {nav(`nav.${section}`)}
        </Link>
      )),
    },
    {
      title: t("legalTitle"),
      links: (["privacy", "terms", "deleteAccount"] as const).map((page) => (
        <Link
          key={page}
          href={page === "deleteAccount" ? "/delete-account" : `/${page}`}
          className={linkClass}
        >
          {t(page)}
        </Link>
      )),
    },
  ];

  return (
    <footer
      className={cn(
        "relative isolate mt-8 overflow-hidden rounded-t-4xl bg-brand text-neutral-0 sm:mt-12 print:rounded-none print:bg-transparent print:text-fg",
        dotsOnBrand,
      )}
    >
      <div className="absolute inset-0 -z-10 print:hidden">
        <StampsBackdrop variant="footer" />
      </div>

      {/* On phones the space at the bottom keeps the back-to-top button off the last line. */}
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-24 sm:px-6 sm:pt-16 sm:pb-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-12 print:hidden">
          {/* The brand: logo, the hero's line, and where the customer app is (as in the hero) */}
          <div className="flex flex-col items-start gap-4">
            <Link href="/" className={cn("inline-flex items-center gap-3 rounded-full", focusRingOnBlue)}>
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-neutral-0">
                <BrandMark className="size-8" />
              </span>
              <span className="text-2xl font-black">{nav("brand")}</span>
            </Link>
            <p className="max-w-xs leading-7 text-neutral-0/75">{hero("lead")}</p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="basis-full text-neutral-0/75">{hero("stores")}</span>
              <StoreBadges focusClass={focusRingOnBlue} />
            </div>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title} className="flex flex-col gap-3">
              <h2 className="font-bold">{column.title}</h2>
              <ul className="flex flex-col">
                {column.links.map((link) => (
                  <li key={link.key}>{link}</li>
                ))}
              </ul>
            </nav>
          ))}

          {whatsapp && (
            <div className="flex flex-col gap-3">
              <h2 className="font-bold">{t("contactTitle")}</h2>
              <ul className="flex flex-col gap-2">
                <li>
                  {/* The square and its words are one link: hovering either turns the square amber and the words too */}
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn("group inline-flex items-center gap-3 rounded-xl text-neutral-0/75 transition-colors hover:text-amber", focusRingOnBlue)}
                  >
                    <span
                      className={cn(
                        "grid size-11 shrink-0 place-items-center rounded-xl border border-neutral-0/20 bg-neutral-0/10 text-neutral-0 transition-colors",
                        "group-hover:border-amber group-hover:bg-amber group-hover:text-ink",
                      )}
                    >
                      <WhatsappLogo aria-hidden weight="fill" className="size-6" />
                    </span>
                    {t("whatsapp")}
                  </a>
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* sm:pe-16: the back-to-top button floats in this corner; the language switch stays clear of it */}
        <div className="mt-12 flex flex-col-reverse gap-4 border-t-2 border-dashed border-neutral-0/20 pt-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:pe-16 print:mt-0 print:border-0">
          <p className="text-neutral-0/75 print:text-fg-muted">{t("rights", { year: new Date().getFullYear() })}</p>
          <div className="print:hidden">
            <LocaleSwitch
              pathname={pathname}
              locale={otherLocale}
              label={nav("switchLocale")}
              ariaLabel={nav("switchLocaleLabel")}
              className={cn(linkClass, "font-medium")}
            />
          </div>
        </div>
      </div>
      <BackToTop label={t("backToTop")} />
    </footer>
  );
}
