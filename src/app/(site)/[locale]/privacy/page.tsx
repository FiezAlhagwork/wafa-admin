import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { legalMetadata } from "@/site/legal/metadata";
import { PrivacyPolicy } from "@/site/legal/PrivacyPolicy";
import { SiteFooter } from "@/site/layout/SiteFooter";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return legalMetadata(locale, "privacy", "/privacy");
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      {/* No header here: on a long page to read it only got in the way. The logo at the top goes home, the footer has the rest. */}
      <PrivacyPolicy />
      <SiteFooter pathname="/privacy" />
    </>
  );
}
