"use client";

import type { Icon } from "@phosphor-icons/react";
import { CheckCircle, Crown, RocketLaunch, Storefront } from "@phosphor-icons/react/ssr";
import { useId, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { brandOutline, ctaButton } from "@/site/home/styles";
import type { Duration } from "./service";

/** A package as the server formatted it: the browser only picks which length to show. */
export type Plan = {
  id: number;
  name: string;
  features: string[];
  prices: Partial<Record<Duration, { usd: string; syp: string }>>;
};

type PricingPlansProps = {
  plans: Plan[];
  /** The lengths some package is sold for, shortest first, with their names ("3 أشهر") and "/ 3 أشهر". */
  durations: { months: Duration; label: string; period: string }[];
  durationsLabel: string;
  /** Shown on a package that isn't sold for the chosen length. */
  notOffered: string;
  /** The badge on the featured (middle) package. */
  popular: string;
  cta: string;
};

/** One icon per package by position: a growing shop, from the smallest package to the largest. */
const planIcons: Icon[] = [Storefront, RocketLaunch, Crown];

/**
 * The subscription lengths as a row of pills, and a card per package with its price for the chosen length.
 * With three packages or more the middle one is featured: dark outline, blue offset shadow, a badge and the amber button.
 */
export function PricingPlans({ plans, durations, durationsLabel, notOffered, popular, cta }: PricingPlansProps) {
  const [months, setMonths] = useState(durations[0].months);
  const name = useId();
  const period = durations.find((duration) => duration.months === months)?.period;
  // The API has no "featured" flag: the middle package of three or more is the one shown first-among-equals
  const featured = plans.length >= 3 ? Math.floor(plans.length / 2) : -1;

  return (
    <div className="flex w-full flex-col items-center gap-10">
      {/* Native radios: arrow keys move between them, and they work before the page's script has loaded. */}
      <fieldset data-reveal="up" className="flex rounded-full bg-surface p-1.5 shadow-card">
        <legend className="sr-only">{durationsLabel}</legend>
        {durations.map((duration) => (
          <label key={duration.months} className="relative">
            <input
              type="radio"
              name={name}
              value={duration.months}
              checked={duration.months === months}
              onChange={() => setMonths(duration.months)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex h-11 cursor-pointer items-center rounded-full px-5 font-bold text-fg-muted transition-colors select-none hover:text-fg sm:px-7",
                "peer-checked:bg-brand peer-checked:text-neutral-0",
                "peer-focus-visible:ring-2 peer-focus-visible:ring-focus peer-focus-visible:ring-offset-2",
              )}
            >
              {duration.label}
            </span>
          </label>
        ))}
      </fieldset>

      <ul
        className={cn(
          // Stacked until there is room for the whole row; the extra gap leaves space for the featured card's badge
          "grid w-full gap-8 lg:items-center lg:gap-6",
          plans.length === 1 && "max-w-sm",
          plans.length === 2 && "max-w-3xl sm:grid-cols-2",
          plans.length >= 3 && "max-w-md lg:max-w-none lg:grid-cols-3",
        )}
      >
        {plans.map((plan, index) => {
          const price = plan.prices[months];
          const isFeatured = index === featured;
          const PlanIcon = planIcons[index % planIcons.length];
          return (
            <li
              key={plan.id}
              data-reveal="up"
              style={{ "--reveal-delay": `${index * 120}ms` } as CSSProperties}
              className={cn(
                "relative flex flex-col gap-6 rounded-3xl bg-surface p-7 sm:p-8",
                isFeatured ? cn(brandOutline, "lg:py-10") : "shadow-card",
              )}
            >
              {isFeatured && (
                <p
                  className={cn(
                    "absolute inset-x-0 -top-4 mx-auto w-fit rounded-full bg-amber px-4 py-1 text-sm font-bold text-ink",
                    "border-2 border-ink",
                  )}
                >
                  {popular}
                </p>
              )}

              <div className="flex flex-col items-start gap-4">
                <span
                  className={cn(
                    "grid size-12 place-items-center rounded-2xl",
                    isFeatured ? "bg-amber text-ink" : "bg-brand text-neutral-0",
                  )}
                >
                  <PlanIcon aria-hidden weight="fill" className="size-6" />
                </span>
                <h3 className="text-2xl font-black text-fg">{plan.name}</h3>
              </div>

              {price ? (
                <div className="flex flex-col gap-1">
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    <span dir="ltr" className="text-5xl font-black text-fg">
                      {price.usd}
                    </span>
                    <span className="text-lg font-bold text-fg-muted">{period}</span>
                  </p>
                  <p className="font-medium text-fg-muted">{price.syp}</p>
                </div>
              ) : (
                <p className="flex min-h-21 items-center text-fg-muted">{notOffered}</p>
              )}

              <ul className="flex flex-col gap-3 border-t-2 border-dashed border-border pt-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2.5 text-fg">
                    <CheckCircle aria-hidden weight="fill" className="size-5 shrink-0 text-success" />
                    {feature}
                  </li>
                ))}
              </ul>

              <a href="#waitlist" className={ctaButton(isFeatured ? "accent" : "plain", "mt-auto h-12 w-full text-base")}>
                {cta}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
