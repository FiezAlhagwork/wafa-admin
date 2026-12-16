"use client";

import { CheckCircle } from "@phosphor-icons/react/ssr";
import { useId, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { ctaButton } from "@/site/home/styles";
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
  /** The lengths some package is sold for, shortest first, with their names ("3 أشهر") and "for 3 months". */
  durations: { months: Duration; label: string; period: string }[];
  durationsLabel: string;
  /** Shown on a package that isn't sold for the chosen length. */
  notOffered: string;
  cta: string;
};

/** The subscription lengths as a row of pills, and a card per package with its price for the chosen length. */
export function PricingPlans({ plans, durations, durationsLabel, notOffered, cta }: PricingPlansProps) {
  const [months, setMonths] = useState(durations[0].months);
  const name = useId();
  const period = durations.find((duration) => duration.months === months)?.period;

  return (
    <div className="flex w-full flex-col items-center gap-8">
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
          "grid w-full gap-5 sm:gap-6",
          plans.length === 1 && "max-w-sm",
          plans.length === 2 && "max-w-3xl sm:grid-cols-2",
          plans.length >= 3 && "sm:grid-cols-2 lg:grid-cols-3",
        )}
      >
        {plans.map((plan, index) => {
          const price = plan.prices[months];
          return (
            <li
              key={plan.id}
              data-reveal="up"
              style={{ "--reveal-delay": `${index * 120}ms` } as CSSProperties}
              className="flex flex-col gap-6 rounded-3xl bg-surface p-7 shadow-card sm:p-8"
            >
              <h3 className="text-2xl font-black text-fg">{plan.name}</h3>

              {price ? (
                <div className="flex flex-col gap-1">
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    <span dir="ltr" className="text-5xl font-black text-fg">
                      {price.usd}
                    </span>
                    <span className="text-fg-muted">{period}</span>
                  </p>
                  <p className="font-medium text-fg-muted">{price.syp}</p>
                </div>
              ) : (
                <p className="flex min-h-21 items-center text-fg-muted">{notOffered}</p>
              )}

              <ul className="flex flex-col gap-3 border-t border-border pt-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2.5 text-fg">
                    <CheckCircle aria-hidden weight="fill" className="size-5 shrink-0 text-success" />
                    {feature}
                  </li>
                ))}
              </ul>

              <a href="#waitlist" className={ctaButton("plain", "mt-auto h-12 w-full text-base")}>
                {cta}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
