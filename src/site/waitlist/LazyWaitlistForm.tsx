"use client";

import { ArrowClockwise, WhatsappLogo } from "@phosphor-icons/react/ssr";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { ctaButton } from "@/site/home/styles";
import type { WaitlistFormProps } from "./WaitlistForm";

/** How far ahead of the form its code starts loading, so it is ready by the time the visitor gets there. */
const loadAhead = "800px";

/** What to show if the form's code can't be fetched (a weak or dropped connection). */
export type LoadFailedText = {
  message: string;
  retry: string;
  contact: string;
};

type LazyWaitlistFormProps = WaitlistFormProps & {
  failedText: LoadFailedText;
  /** Digits only, as wa.me expects. Empty: no WhatsApp link. */
  whatsapp: string;
};

/**
 * The waiting-list form, loaded when the visitor comes near it (or lands on #waitlist). It brings react-hook-form, zod
 * and the dropdowns; kept out of the page's first load, a phone no longer spends seconds running them for a form at the
 * bottom of the page. Until it is ready a still copy holds its place, with the same title, labels and sizes, so nothing
 * moves when the real one comes in. (The code is fetched first and the form swapped in after, so there is no blank.)
 * If the code can't be fetched, the still copy gives way to a message with a retry button and WhatsApp, so the visitor
 * is never left with a form that does nothing.
 */
export function LazyWaitlistForm({ failedText, whatsapp, ...props }: LazyWaitlistFormProps) {
  const placeholder = useRef<HTMLDivElement>(null);
  const [Form, setForm] = useState<ComponentType<WaitlistFormProps> | null>(null);
  const [failed, setFailed] = useState(false);

  function load() {
    import("./WaitlistForm").then(
      // A function in state is called as an updater: wrap the component in one
      (module) => setForm(() => module.WaitlistForm),
      () => setFailed(true),
    );
  }

  useEffect(() => {
    const node = placeholder.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        load();
      },
      { rootMargin: `${loadAhead} 0px` },
    );
    observer.observe(node);
    return () => observer.disconnect();
    // Once, on mount: the retry button calls load() itself
  }, []);

  if (Form) return <Form {...props} />;

  if (failed) {
    return (
      <div role="alert" className="flex flex-col items-center gap-5 py-6 text-center">
        <p className="text-lg text-fg-muted">{failedText.message}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className={ctaButton("accent", "h-12 px-6 text-base")}
            onClick={() => {
              setFailed(false);
              load();
            }}
          >
            <ArrowClockwise aria-hidden weight="bold" />
            {failedText.retry}
          </button>
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className={ctaButton("plain", "h-12 px-6 text-base")}
            >
              <WhatsappLogo aria-hidden weight="fill" />
              {failedText.contact}
            </a>
          )}
        </div>
      </div>
    );
  }

  const { text } = props;
  const box = "h-12 rounded-xl border border-border-input bg-surface";
  const field = (label: string) => (
    <div key={label} className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-fg">{label}</span>
      <div className={box} />
    </div>
  );

  return (
    <div ref={placeholder} aria-hidden className="pointer-events-none flex flex-col gap-5 select-none">
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <span className="text-lg font-black text-fg">{text.title}</span>
          <span className="text-sm text-fg-muted">{text.allRequired}</span>
        </div>
        <div className="flex flex-col gap-5">
          {[text.fields.ownerName, text.fields.phone, text.fields.businessName].map(field)}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">{[text.fields.businessType, text.fields.governorate].map(field)}</div>
        {field(text.fields.address)}
        <div className={ctaButton("accent", "w-full")}>{text.submit}</div>
      </div>
      <p className="-mt-1 text-center text-sm text-fg-muted">{text.privacy}</p>
    </div>
  );
}
