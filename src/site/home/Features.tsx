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
          Customers: a bold amber panel with a big headline, the four points as navy pills, and the hand-held phone
          rising from a navy circle on the other side. Each pill keeps its explanation for screen readers.
        */}
        <div
          data-reveal="start"
          className="relative isolate grid gap-10 overflow-hidden rounded-3xl bg-amber px-7 pt-10 text-ink sm:px-12 sm:pt-14 lg:grid-cols-[1fr_auto] lg:gap-12 lg:px-16"
        >
          <div className="flex flex-col gap-6 lg:pb-16">
            <h3 className="flex items-center gap-2 text-base font-bold">
              <User aria-hidden weight="duotone" className="size-5" />
              {t("customers.title")}
            </h3>
            <p className="max-w-xl text-4xl leading-tight font-black text-balance sm:text-5xl lg:text-6xl">
              {t("customers.headline")}
            </p>
            <ul className="flex max-w-xl flex-wrap gap-2.5">
              {customerItems.map((item, index) => {
                const Icon = customerIcons[index];
                return (
                  <li
                    key={index}
                    className="flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-base font-bold text-neutral-0"
                  >
                    {Icon && <Icon aria-hidden weight="fill" className="size-5 text-amber" />}
                    {item.title}
                    <span className="sr-only">: {item.text}</span>
                  </li>
                );
              })}
            </ul>
            <p className="flex items-center gap-2">
              <ShieldCheck aria-hidden weight="fill" className="size-5 shrink-0" />
              {t("customers.note")}
            </p>
          </div>

          {/* The customer app on a card's details, with its reward ready, held in a hand rising from a navy circle. */}
          <div className="relative mx-auto self-end">
            <span
              aria-hidden
              className="absolute start-1/2 -bottom-28 -z-10 size-104 rounded-full bg-ink ltr:-translate-x-1/2 rtl:translate-x-1/2"
            />
            <Image
              src={handCustomerCard}
              alt=""
              sizes="(min-width: 1024px) 22rem, 18rem"
              className="block w-72 sm:w-80 lg:w-88"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
