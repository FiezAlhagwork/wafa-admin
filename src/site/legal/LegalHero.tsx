import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { focusRing } from "@/components/ui/styles";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { BrandMark } from "@/site/layout/BrandMark";

type LegalHeroProps = {
  eyebrow: string;
  title: string;
  lead: string;
  /** Version, last-updated date and similar facts under the lead. */
  meta?: ReactNode;
};

/**
 * The top of the legal pages. They have no site header (a long page to read, the header only got in the way), so the
 * logo here is the way back to the home page, and the footer has the rest of the links.
 */
export async function LegalHero({ eyebrow, title, lead, meta }: LegalHeroProps) {
  const t = await getTranslations("site");

  return (
    <div className="border-b border-border bg-bg">
      <div className="mx-auto max-w-6xl px-4 pt-8 pb-10 sm:px-6 sm:pt-10 sm:pb-12">
        <Link
          href="/"
          className={cn("mb-6 inline-flex min-h-11 items-center gap-2.5 rounded-full pe-2 sm:mb-8 print:hidden", focusRing)}
        >
          <BrandMark className="size-9" />
          <span className="text-xl font-black text-fg">{t("brand")}</span>
          {/* Read out as "Wafa - Home": the visible name first, then where it goes */}
          <span className="sr-only"> - {t("nav.home")}</span>
        </Link>
        <p className="text-sm font-bold text-brand">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-black text-fg sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-fg-muted">{lead}</p>
        {meta && <div className="mt-6 flex flex-wrap items-center gap-2">{meta}</div>}
      </div>
    </div>
  );
}
