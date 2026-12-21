import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { TermsOfUse } from "@/site/legal/TermsOfUse";
import { legalMetadata } from "@/site/legal/metadata";
import { SiteFooter } from "@/site/layout/SiteFooter";

export async function generateMetadata({ params }: PageProps<"/[locale]/terms">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return legalMetadata(locale, "terms", "/terms");
}

export default async function TermsPage({ params }: PageProps<"/[locale]/terms">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      {/* No header here: on a long page to read it only got in the way. The logo at the top goes home, the footer has the rest. */}
      <TermsOfUse />
      <SiteFooter pathname="/terms" />
    </>
  );
}
