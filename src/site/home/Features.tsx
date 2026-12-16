import { Storefront } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import { CustomerFeatures } from "./CustomerFeatures";
import { MerchantFeatures } from "./MerchantFeatures";
import { SectionHeading } from "./SectionHeading";
import { StampsBackdrop } from "./StampsBackdrop";

type Item = { title: string; text: string };

export async function Features() {
  const t = await getTranslations("home.features");
  const merchantItems = t.raw("merchants.items") as Item[];
  const customerItems = t.raw("customers.items") as Item[];

  return (
    <section id="features" aria-labelledby="features-title" className="relative scroll-mt-20 overflow-hidden py-16 sm:py-24">
      <StampsBackdrop variant="features" />
      <div className="relative mx-auto flex max-w-6xl flex-col gap-12 px-4 sm:px-6">
        <SectionHeading id="features-title" eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} reveal="zoom" />

        {/* Merchants */}
        <div className="flex flex-col gap-6">
          <h3 data-reveal="start" className="flex items-center gap-2 text-xl font-bold text-fg">
            <Storefront aria-hidden weight="duotone" className="size-6 text-brand" />
            {t("merchants.title")}
          </h3>
          <MerchantFeatures
            items={merchantItems}
            labels={{ next: t.raw("merchants.next") as string }}
          />
        </div>

        {/* Customers: the amber panel, its points turning with a hand-held phone showing each screen. */}
        <CustomerFeatures
          items={customerItems}
          title={t("customers.title")}
          headline={t("customers.headline")}
          note={t("customers.note")}
          // The same "Next: …" button as the merchants panel, with the same words
          next={t.raw("merchants.next") as string}
        />
      </div>
    </section>
  );
}
