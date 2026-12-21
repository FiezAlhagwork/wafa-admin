"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { ctaButton } from "@/site/home/styles";
import type { WaitlistFormProps } from "./WaitlistForm";

/** How far ahead of the form its code starts loading, so it is ready by the time the visitor gets there. */
const loadAhead = "800px";

/**
 * The waiting-list form, loaded when the visitor comes near it (or lands on #waitlist). It brings react-hook-form, zod
 * and the dropdowns; kept out of the page's first load, a phone no longer spends seconds running them for a form at the
 * bottom of the page. Until it is ready a still copy holds its place, with the same title, labels and sizes, so nothing
 * moves when the real one comes in. (The code is fetched first and the form swapped in after, so there is no blank.)
 */
export function LazyWaitlistForm(props: WaitlistFormProps) {
  const placeholder = useRef<HTMLDivElement>(null);
  const [Form, setForm] = useState<ComponentType<WaitlistFormProps> | null>(null);

  useEffect(() => {
    const node = placeholder.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        // A function in state is called as an updater: wrap the component in one
        void import("./WaitlistForm").then((module) => setForm(() => module.WaitlistForm));
      },
      { rootMargin: `${loadAhead} 0px` },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (Form) return <Form {...props} />;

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
        <div className={ctaButton("accent", "w-full")}>{text.submit}</div>
      </div>
      <p className="-mt-1 text-center text-sm text-fg-muted">{text.privacy}</p>
    </div>
  );
}
