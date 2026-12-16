import { Storefront, WhatsappLogo } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import { ctaButton } from "@/site/home/styles";
import { policy } from "@/site/legal/policy-config";
import { getWaitlistCount, getWaitlistLookups } from "./service";
import { WaitlistForm, type WaitlistFormText } from "./WaitlistForm";

/**
 * The waiting list before launch, on a brand-blue panel: why to sign up and how many shops already did at the start,
 * the form at the end. Without the lists the form needs, it says so and offers WhatsApp; without the count, the
 * count is left out.
 */
export async function Waitlist() {
  const [t, lookups, count] = await Promise.all([
    getTranslations("home.waitlist"),
    getWaitlistLookups(),
    getWaitlistCount(),
  ]);
  // The same contact number as the privacy policy, in the digits-only form wa.me expects
  const whatsapp = policy.phone.replace(/[^\d]/g, "");

  return (
    <section id="waitlist" aria-labelledby="waitlist-title" className="scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 rounded-4xl bg-brand px-6 py-12 text-neutral-0 sm:px-12 sm:py-14 lg:grid-cols-[1fr_1.25fr] lg:items-center lg:gap-14 lg:px-16">
          <div data-reveal="start" className="flex flex-col items-start">
            <p className="text-sm font-bold text-amber">{t("eyebrow")}</p>
            <h2 id="waitlist-title" className="mt-2 text-3xl font-black sm:text-4xl">
              {t("title")}
            </h2>
            <p className="mt-4 text-lg leading-8 text-neutral-0/80">{t("lead")}</p>
            {count !== null && (
              <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber px-4 py-2 font-bold text-ink">
                <Storefront aria-hidden weight="fill" className="size-5" />
                {t("count", { count })}
              </p>
            )}
          </div>

          <div data-reveal="up" className="rounded-3xl bg-surface p-6 text-fg shadow-card sm:p-8">
            {lookups ? (
              <WaitlistForm
                governorates={lookups.governorates}
                businessTypes={lookups.business_types}
                text={t.raw("form") as WaitlistFormText}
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
