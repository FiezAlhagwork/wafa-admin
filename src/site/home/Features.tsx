import { Bread, Cake, Coffee, Flower, ShieldCheck, Storefront, User } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/cn";
import { MerchantFeatures } from "./MerchantFeatures";
import handCustomerCard from "./screens/hand-customer-card.webp";
import qrSample from "./screens/qr-sample.webp";
import { SectionHeading } from "./SectionHeading";
import { StampsBackdrop } from "./StampsBackdrop";

type Item = { title: string; text: string };

/** A little picture on top of each customer tile that shows the point at a glance. They are samples, not data. */
function OtpPicture() {
  return (
    <div dir="ltr" className="flex gap-2">
      {["4", "8", "2", ""].map((digit, index) => (
        <span
          key={index}
          className={cn(
            "grid h-12 w-10 place-items-center rounded-xl border-[1.5px] bg-surface text-xl font-black",
            index === 2 ? "border-brand" : "border-border-strong",
          )}
        >
          {digit}
        </span>
      ))}
    </div>
  );
}

function ShopsPicture() {
  return (
    <div className="flex gap-2.5">
      {[Cake, Coffee, Bread, Flower].map((Icon, index) => (
        <span key={index} className="grid size-12 place-items-center rounded-full bg-surface shadow-card">
          <Icon weight="duotone" className="size-6 text-brand" />
        </span>
      ))}
    </div>
  );
}

function OffersPicture({ label }: { label: string }) {
  return (
    <div className="flex w-5/6 items-center justify-between rounded-2xl bg-surface px-4 py-3 text-sm font-bold shadow-card">
      {label}
      {/* A switch turned off: the visitor can stop a shop's offers. */}
      <span className="relative h-5.5 w-10 rounded-full bg-border-strong">
        <span className="absolute start-0.75 top-0.75 size-4 rounded-full bg-surface" />
      </span>
    </div>
  );
}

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
          Customers: a bento of tiles. The big blue one carries the headline, the note and the hand-held phone; each
          small one has a little picture of its point. The QR tile is amber, to catch the eye.
        */}
        <div data-reveal="start" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1fr]">
          <div
            className={cn(
              "flex flex-col gap-4 overflow-hidden rounded-3xl bg-brand px-7 pt-8 text-neutral-0 sm:col-span-2 lg:col-span-1 lg:row-span-2",
              "bg-[radial-gradient(color-mix(in_oklab,var(--color-neutral-0)_9%,transparent)_1.6px,transparent_1.7px)] bg-size-[22px_22px]",
            )}
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-amber">
              <User aria-hidden weight="duotone" className="size-5" />
              {t("customers.title")}
            </h3>
            <p className="text-3xl leading-snug font-black">{t("customers.headline")}</p>
            <p className="flex items-center gap-3 self-start rounded-2xl border border-neutral-0/25 bg-neutral-0/7 px-4 py-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-amber text-ink">
                <ShieldCheck aria-hidden weight="fill" className="size-4" />
              </span>
              {t("customers.note")}
            </p>
            {/* The customer app on a card's details, with its reward ready, held in a hand rising from the bottom. */}
            <Image
              src={handCustomerCard}
              alt=""
              sizes="18rem"
              className="mx-auto mt-auto block w-64 sm:w-72"
            />
          </div>

          {customerItems.map((item, index) => (
            <div
              key={index}
              className={cn(
                "flex flex-col gap-2 rounded-3xl p-6",
                index === 1 ? "bg-amber text-ink" : "border border-ink/6 bg-surface text-fg shadow-card",
              )}
            >
              <div
                aria-hidden
                className={cn(
                  "mb-3 grid h-32 place-items-center rounded-2xl",
                  index === 1 ? "bg-surface" : "bg-paper",
                )}
              >
                {index === 0 && <OtpPicture />}
                {index === 1 && <Image src={qrSample} alt="" sizes="6.5rem" className="w-26" />}
                {index === 2 && <ShopsPicture />}
                {index === 3 && <OffersPicture label={t("customers.offersFrom")} />}
              </div>
              <h4 className="text-xl font-bold">{item.title}</h4>
              <p className={cn("leading-7", index === 1 ? "text-ink/80" : "text-fg-muted")}>{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
