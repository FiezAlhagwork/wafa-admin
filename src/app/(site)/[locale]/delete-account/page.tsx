import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { DeleteAccount } from "@/site/legal/DeleteAccount";
import { legalMetadata } from "@/site/legal/metadata";
import { SiteFooter } from "@/site/layout/SiteFooter";

export async function generateMetadata({ params }: PageProps<"/[locale]/delete-account">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return legalMetadata(locale, "deleteAccount", "/delete-account");
}

export default async function DeleteAccountPage({ params }: PageProps<"/[locale]/delete-account">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      {/* No header, like privacy and terms: the logo at the top of the page goes home, the footer has the rest. */}
      <DeleteAccount />
      <SiteFooter pathname="/delete-account" />
    </>
  );
}
