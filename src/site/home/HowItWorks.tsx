import type { Icon } from "@phosphor-icons/react";
import { Coffee, Gift, PencilSimpleLine, QrCode } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { SectionHeading } from "./SectionHeading";
import { StampsBackdrop } from "./StampsBackdrop";

type Step = { title: string; text: string };
type CardText = { title: string; notifyLabel: string; notifyTitle: string; notifyText: string };

/** One icon per step, in the same order as home.how.steps. The last one (the reward) is the only amber one. */
const stepIcons: Icon[] = [PencilSimpleLine, QrCode, Gift];

/** Stamps on the sample card below the steps: four stamped, one empty, then the reward. */
const stamped = 4;
const total = 5;

const delay = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;

/** A dashed curved arrow between two steps, pointing to the next one (mirrored in English). */
function Arrow({ down }: { down?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 140 50"
      className={cn("hidden h-12 w-32 shrink-0 text-ink lg:block ltr:-scale-x-100", down ? "mt-6" : "mt-0")}
    >
      <path
        d={down ? "M134 10 C100 46 40 46 8 18" : "M134 32 C100 0 40 0 8 26"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="4 6"
        strokeLinecap="round"
      />
      <path
        d={down ? "M8 18 l2 9 M8 18 l9 2" : "M8 26 l9 -1 M8 26 l2 -9"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** A small window, like the ones in a browser, holding a sample of what the steps look like in the app. */
function SampleWindow({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-2xl bg-surface shadow-card", className)}>
      <div aria-hidden className="flex h-9 items-center gap-1.5 bg-brand px-4">
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="size-2.5 rounded-full bg-neutral-0/85" />
        ))}
      </div>
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <p className="font-bold text-fg">{title}</p>
        {children}
      </div>
    </div>
  );
}

/**
 * The three steps on a white panel, with dashed curved arrows between them, and under them two small windows:
 * a sample card filling up and the notification a customer gets when the reward is ready.
 */
export async function HowItWorks() {
  const t = await getTranslations("home.how");
  const steps = t.raw("steps") as Step[];
  const card = t.raw("card") as CardText;

  return (
    <section id="how" aria-labelledby="how-title" className="relative scroll-mt-20 overflow-hidden py-16 sm:py-24">
      <StampsBackdrop variant="how" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-12 rounded-4xl bg-surface px-6 py-12 shadow-card sm:px-12 sm:py-14 lg:px-16">
          <SectionHeading id="how-title" eyebrow={t("eyebrow")} title={t("title")} lead={t("lead")} reveal="down" />

          <ol className="flex flex-col items-center gap-10 lg:flex-row lg:items-start lg:justify-center lg:gap-0">
            {steps.map((step, index) => {
              const StepIcon = stepIcons[index] ?? Gift;
              const reward = index === steps.length - 1;
              return (
                <li key={index} className="contents">
                  {index > 0 && <Arrow down={index % 2 === 0} />}
                  <div
                    data-reveal="up"
                    style={delay(index * 180)}
                    className="flex max-w-72 flex-col items-center gap-3 text-center"
                  >
                    <span className="mb-2 grid size-21 place-items-center rounded-3xl bg-surface shadow-card">
                      <span
                        className={cn(
                          "grid size-12 place-items-center rounded-2xl",
                          reward ? "bg-amber text-ink" : "bg-brand text-neutral-0",
                        )}
                      >
                        <StepIcon aria-hidden weight="fill" className="size-6" />
                      </span>
                    </span>
                    <h3 className="text-xl font-bold text-fg">
                      <span className="sr-only">{index + 1}. </span>
                      {step.title}
                    </h3>
                    <p className="leading-7 text-fg-muted">{step.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Samples of the steps in the app. Decorative: the steps above already say it. */}
          <div aria-hidden className="grid gap-5 md:grid-cols-2 md:gap-6">
            <SampleWindow title={card.title}>
              <div className="flex flex-wrap gap-2.5">
                {Array.from({ length: total + 1 }, (_, index) => {
                  const gift = index === total;
                  const done = !gift && index < stamped;
                  return (
                    <span
                      key={index}
                      data-reveal="zoom"
                      style={delay(400 + index * 140)}
                      className={cn(
                        "grid size-11 place-items-center rounded-full",
                        gift
                          ? "bg-amber text-ink"
                          : done
                            ? "bg-brand text-neutral-0"
                            : "border-2 border-dashed border-border-strong",
                      )}
                    >
                      {gift ? (
                        <Gift weight="fill" className="size-5" />
                      ) : (
                        done && <Coffee weight="fill" className="size-5" />
                      )}
                    </span>
                  );
                })}
              </div>
            </SampleWindow>

            <SampleWindow title={card.notifyLabel}>
              <div data-reveal="up" style={delay(900)} className="flex items-center gap-3 rounded-2xl bg-paper p-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-neutral-0">
                  <Gift weight="fill" className="size-5" />
                </span>
                <span className="flex flex-col">
                  <span className="font-bold text-fg">{card.notifyTitle}</span>
                  <span className="text-sm text-fg-muted">{card.notifyText}</span>
                </span>
              </div>
            </SampleWindow>
          </div>
        </div>
      </div>
    </section>
  );
}
