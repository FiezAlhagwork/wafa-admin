import { CurrencyDollar, Gift, WhatsappLogo } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import { SectionHeading } from "@/site/home/SectionHeading";
import { StampsBackdrop } from "@/site/home/StampsBackdrop";
import { ctaButton } from "@/site/home/styles";
import { policy } from "@/site/legal/policy-config";
import { PricingPlans, type Plan } from "./PricingPlans";
import { formatSyp, formatUsd, getPricing, type Duration } from "./service";

/**
 * The packages with their prices for 1, 3 or 12 months, in dollars and in Syrian pounds, the free trial and today's
 * exchange rate. Without prices (the backend down) the section stays, with a WhatsApp link to ask for them.
 */
export async function Pricing() {
  const [t, pricing] = await Promise.all([getTranslations("home.pricing"), getPricing()]);
  // The same contact number as the privacy policy, in the digits-only form wa.me expects
  const whatsapp = policy.phone.replace(/[^\d]/g, "");

  // Every length some package is sold for, shortest first
  const durations = [...new Set(pricing?.packages.flatMap((pack) => pack.prices.map((price) => price.duration_months)))]
    .sort((a, b) => a - b)
    .map((months) => ({ months, label: t(`durations.${months}`), period: t(`period.${months}`) }));

  const plans: Plan[] = (pricing?.packages ?? []).map((pack) => ({
    id: pack.id,
    name: pack.name,
    features: [t("cards", { count: pack.cards_limit }), t("campaigns", { count: pack.weekly_campaigns_limit })],
    prices: Object.fromEntries(
      pack.prices.map((price) => [
        price.duration_months,
        { usd: formatUsd(price.price_usd), syp: t("syp", { amount: formatSyp(price.amount_syp) }) },
      ]),
    ) as Plan["prices"],
  }));

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="relative scroll-mt-20 overflow-hidden py-16 sm:py-24">
      <StampsBackdrop variant="pricing" />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-10 px-4 sm:px-6">
        <SectionHeading
          id="pricing-title"
          eyebrow={t("eyebrow")}
          title={t("title")}
          titleMark={t("titleMark")}
          lead={t("lead")}
        />

        {pricing && plans.length > 0 && durations.length > 0 ? (
          <>
            {/* A note, not an action: dashed amber edge on a soft fill, no shadow */}
            {pricing.trial_days > 0 && (
              <p
                data-reveal="zoom"
                className="-mt-4 inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-amber bg-amber-soft px-4 py-2 text-center font-bold text-ink"
              >
                <Gift aria-hidden weight="fill" className="size-5 shrink-0" />
                {t("trial", { days: pricing.trial_days })}
              </p>
            )}
            <PricingPlans
              plans={plans}
              durations={durations as { months: Duration; label: string; period: string }[]}
              durationsLabel={t("durationsLabel")}
              notOffered={t("notOffered")}
              popular={t("popular")}
              cta={t("cta")}
            />
            {/* Today's rate, as the backend uses it for the pound prices above. -mt-4: close under the cards, part of them */}
            <p
              data-reveal="up"
              className="-mt-4 inline-flex items-center gap-3 rounded-full bg-surface py-1.5 ps-1.5 pe-5 text-fg shadow-card"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-neutral-0">
                <CurrencyDollar aria-hidden weight="bold" className="size-4.5" />
              </span>
              <span className="text-fg-muted">{t("rate")}</span>
              <span className="font-bold">{t("rateValue", { amount: formatSyp(pricing.exchange_rate_syp) })}</span>
            </p>
          </>
        ) : (
          <div data-reveal="up" className="flex flex-col items-center gap-5 text-center">
            <p className="max-w-md text-lg text-fg-muted">{t("unavailable")}</p>
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className={ctaButton("accent", "h-12 px-6 text-base")}
              >
                <WhatsappLogo aria-hidden weight="fill" />
                {t("contact")}
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
