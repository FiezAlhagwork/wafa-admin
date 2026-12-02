import {
  BellSimpleSlash,
  DeviceMobile,
  MagnifyingGlass,
  QrCode,
  ShieldCheck,
  Storefront,
  User,
} from "@phosphor-icons/react/ssr";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/cn";
import { MerchantFeatures } from "./MerchantFeatures";
import handCustomerCard from "./screens/hand-customer-card.webp";
import { SectionHeading } from "./SectionHeading";
import { StampsBackdrop } from "./StampsBackdrop";

type Item = { title: string; text: string };

/** One icon per customer item, in the same order as home.features.customers.items. */
const customerIcons = [DeviceMobile, QrCode, MagnifyingGlass, BellSimpleSlash];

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

        {/*
          Customers: the same look as the merchant panel (dots, amber icon circles, the hand-held phone coming out over
          the top edge), but on the other side, and all four points shown at once.
        */}
        <div
          data-reveal="start"
          className={cn(
            "relative isolate grid gap-8 rounded-3xl bg-brand px-7 pt-9 text-neutral-0 sm:px-9 lg:mt-28 sm:pt-11 lg:grid-cols-[1fr_auto] lg:gap-16 lg:px-16 lg:pt-14",
            "bg-[radial-gradient(color-mix(in_oklab,var(--color-neutral-0)_9%,transparent)_1.6px,transparent_1.7px)] bg-size-[22px_22px]",
          )}
        >
          <div className="flex flex-col gap-7 pb-2 lg:pb-14">
            <div className="flex flex-col gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold text-amber">
                <User aria-hidden weight="duotone" className="size-5" />
                {t("customers.title")}
              </h3>
              <p className="text-2xl leading-snug font-black sm:text-3xl">{t("customers.headline")}</p>
            </div>

            <ul className="grid gap-6 sm:grid-cols-2 sm:gap-x-10">
              {customerItems.map((item, index) => {
                const Icon = customerIcons[index];
                return (
                  <li key={index} className="flex gap-3.5">
                    {Icon && (
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-amber text-ink">
                        <Icon aria-hidden weight="fill" className="size-5" />
                      </span>
                    )}
                    <div className="flex flex-col gap-1">
                      <h4 className="text-lg font-bold">{item.title}</h4>
                      <p className="leading-7 text-neutral-0/80">{item.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <p className="flex items-center gap-3 self-start rounded-2xl border border-neutral-0/25 bg-neutral-0/7 px-4 py-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-amber text-ink">
                <ShieldCheck aria-hidden weight="fill" className="size-4" />
              </span>
              {t("customers.note")}
            </p>
          </div>

          {/*
            The customer app on a card's details, with its reward ready, held in a hand. It stands on the panel's
            bottom edge with the phone over the top edge; on small screens it sits under the text, inside the panel.
          */}
          <Image
            src={handCustomerCard}
            alt=""
            sizes="(min-width: 1024px) 21rem, 18rem"
            className="mx-auto block w-64 self-end sm:w-72 lg:-mt-32 lg:w-84"
          />
        </div>
      </div>
    </section>
  );
}
