import type { Icon } from "@phosphor-icons/react";
import { Gift, Phone, Users, WhatsappLogo } from "@phosphor-icons/react/ssr";
import { getLocale, getTranslations } from "next-intl/server";
import { cn } from "@/lib/cn";
import { Squiggle } from "@/site/home/Squiggle";
import { StampsBackdrop } from "@/site/home/StampsBackdrop";
import { ctaButton, dotsOnBrand, inkOutline } from "@/site/home/styles";
import { policy } from "@/site/legal/policy-config";
import { getPricing } from "@/site/pricing/service";
import { getWaitlistCount, getWaitlistLookups } from "./service";
import { WaitlistCount, type CountForms } from "./WaitlistCount";
import { LazyWaitlistForm } from "./LazyWaitlistForm";
import type { WaitlistFormText } from "./WaitlistForm";

type Perk = { icon: Icon; text: string; accent?: boolean };

/**
 * The waiting list before launch, as wide as the other sections: a dotted brand-blue panel with why to sign up and
 * how many shops already did at the start, and the form on a white card at the end (one column on phones).
 * Without the lists the form needs, it says so and offers WhatsApp; without the count, or at zero, the count is left
 * out; without the prices, the free trial is (its length comes from them).
 */
export async function Waitlist() {
  const [t, locale, lookups, count, pricing] = await Promise.all([
    getTranslations("home.waitlist"),
    getLocale(),
    getWaitlistLookups(),
    getWaitlistCount(),
    // The same request as the pricing section's, so Next fetches it once
    getPricing(),
  ]);
  // The same contact number as the privacy policy, in the digits-only form wa.me expects
  const whatsapp = policy.phone.replace(/[^\d]/g, "");

  const trialDays = pricing?.trial_days ?? 0;
  const perks: Perk[] = [
    ...(trialDays > 0 ? [{ icon: Gift, text: t("perks.trial", { days: trialDays }), accent: true }] : []),
    { icon: Phone, text: t("perks.contact") },
    { icon: Users, text: t("perks.free") },
  ];

  return (
    <section id="waitlist" aria-labelledby="waitlist-title" className="relative scroll-mt-20 py-16 sm:py-24">
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* The whole panel comes in as one (fade and rise); nothing inside moves on its own */}
        <div
          data-reveal="up"
          className={cn(
            "relative isolate grid gap-10 overflow-hidden rounded-4xl bg-brand px-6 py-12 text-neutral-0 sm:px-12 sm:py-14 lg:grid-cols-2 lg:items-center lg:gap-14 lg:px-16",
            dotsOnBrand,
          )}
        >
          {/* Out of the grid's flow, behind the content */}
          <div className="absolute inset-0 -z-10">
            <StampsBackdrop variant="waitlist" />
          </div>

          <div className="flex flex-col items-start">
            <p className="text-sm font-bold text-amber">{t("eyebrow")}</p>
            <h2 id="waitlist-title" className="mt-2 text-3xl leading-tight font-black sm:text-4xl">
              {t("titleStart")}{" "}
              {/* The hero's amber wave, under the key words */}
              <span className="inline-block">
                {t("titleMark")}
                <Squiggle className="mt-1" />
              </span>
            </h2>
            <p className="mt-4 text-lg leading-8 text-neutral-0/80">{t("lead")}</p>

            {/* The tiles of "how it works", on blue: the free trial amber, the rest a faint white */}
            <ul className="mt-8 flex flex-col gap-4">
              {perks.map(({ icon: PerkIcon, text, accent }) => (
                <li key={text} className="flex items-center gap-3 font-bold">
                  <span
                    className={cn(
                      "grid size-12 shrink-0 place-items-center rounded-2xl",
                      accent ? "bg-amber text-ink" : "border border-neutral-0/20 bg-neutral-0/10 text-neutral-0",
                    )}
                  >
                    <PerkIcon aria-hidden weight="fill" className="size-6" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>

            <WaitlistCount initial={count} forms={t.raw("count") as CountForms} locale={locale} />
          </div>

          <div className={cn("rounded-3xl bg-surface p-6 text-fg sm:p-8", inkOutline)}>
            {lookups ? (
              <LazyWaitlistForm
                governorates={lookups.governorates}
                businessTypes={lookups.business_types}
                text={t.raw("form") as WaitlistFormText}
                failedText={{ message: t("loadFailed"), retry: t("retry"), contact: t("contact") }}
                whatsapp={whatsapp}
              />
            ) : (
              <div className="flex flex-col items-center gap-5 py-6 text-center">
                <p className="text-lg text-fg-muted">{t("unavailable")}</p>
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
        </div>
      </div>
    </section>
  );
}
