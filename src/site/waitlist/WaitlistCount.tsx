"use client";

import { Coffee, ForkKnife, Storefront } from "@phosphor-icons/react/ssr";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/** The little circles before the count. On amber and teal the icon stays ink, as text on them does. */
const faces = [
  { icon: Storefront, look: "bg-brand text-neutral-0" },
  { icon: Coffee, look: "bg-amber text-ink" },
  { icon: ForkKnife, look: "bg-teal text-ink" },
];

/** The event the form sends after a sign-up, with the count the backend answered. */
export const joinedEvent = "wafa:waitlist-joined";

/** The sentence for each plural form, with `#` where the number goes ("# محلات سجّلت حتى الآن"). */
export type CountForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

type WaitlistCountProps = {
  /** From the server, or null when it couldn't be loaded. */
  initial: number | null;
  forms: CountForms;
  locale: string;
};

/**
 * "+128 shops signed up so far", hidden while there is no count or it is zero. It follows the form: after a sign-up
 * it shows the count the backend answered with.
 */
export function WaitlistCount({ initial, forms, locale }: WaitlistCountProps) {
  const [count, setCount] = useState(initial);

  useEffect(() => {
    const onJoined = (event: Event) => {
      const answered = (event as CustomEvent<number | null>).detail;
      setCount((current) => (typeof answered === "number" ? answered : (current ?? 0) + 1));
    };
    window.addEventListener(joinedEvent, onJoined);
    return () => window.removeEventListener(joinedEvent, onJoined);
  }, []);

  if (!count) return null;

  const sentence = forms[new Intl.PluralRules(locale).select(count)] ?? forms.other;
  const [before, after = ""] = sentence.split("#");

  return (
    <p className="mt-8 inline-flex items-center gap-3 rounded-full bg-surface py-1.5 ps-1.5 pe-5 font-bold text-fg shadow-card">
      {/* Three kinds of shop, one over the other, in the brand's colours */}
      <span aria-hidden className="flex">
        {faces.map(({ icon: FaceIcon, look }, index) => (
          <span
            key={index}
            className={cn("grid size-7.5 place-items-center rounded-full border-2 border-neutral-0", index > 0 && "-ms-2.5", look)}
          >
            <FaceIcon weight="fill" className="size-3.75" />
          </span>
        ))}
      </span>
      <span>
        {before}
        {/* The plus sign stays before the number in Arabic too */}
        <span dir="ltr">+{count}</span>
        {after}
      </span>
    </p>
  );
}
