"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, LockSimple, WarningCircle } from "@phosphor-icons/react/ssr";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Field, Input, Select } from "@/components/ui";
import { cn } from "@/lib/cn";
import { ctaButton, inkOutline } from "@/site/home/styles";
import { joinWaitlist, normalizePhone, type Lookup } from "./service";
import { joinedEvent } from "./WaitlistCount";

/** Every text the form shows, from messages/*.json (the browser has no messages of its own). */
export type WaitlistFormText = {
  title: string;
  allRequired: string;
  fields: {
    ownerName: string;
    ownerNamePlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    businessName: string;
    businessNamePlaceholder: string;
    businessType: string;
    governorate: string;
    address: string;
    addressPlaceholder: string;
    choose: string;
  };
  submit: string;
  submitting: string;
  privacy: string;
  errors: {
    required: string;
    tooShort: string;
    tooLong: string;
    addressTooShort: string;
    addressTooLong: string;
    phone: string;
    choose: string;
    invalid: string;
    rateLimited: string;
    failed: string;
  };
  success: { title: string; text: string; again: string };
};

export type WaitlistFormProps = {
  governorates: Lookup[];
  businessTypes: Lookup[];
  text: WaitlistFormText;
};

/** The backend's limits on the two names (JoinWaitlistRequest). */
const nameMin = 2;
const nameMax = 80;
/** The backend's limits on the address: the area, the street and the nearest landmark. */
const addressMin = 5;
const addressMax = 200;

function waitlistSchema(errors: WaitlistFormText["errors"]) {
  const name = z.string().trim().min(1, errors.required).min(nameMin, errors.tooShort).max(nameMax, errors.tooLong);
  return z.object({
    owner_name: name,
    business_name: name,
    phone: z
      .string()
      .trim()
      .min(1, errors.required)
      .refine((value) => normalizePhone(value) !== null, errors.phone),
    business_type_id: z.string().min(1, errors.choose),
    governorate_id: z.string().min(1, errors.choose),
    address: z
      .string()
      .trim()
      .min(1, errors.required)
      .min(addressMin, errors.addressTooShort)
      .max(addressMax, errors.addressTooLong),
    website: z.string(),
  });
}

type WaitlistValues = z.infer<ReturnType<typeof waitlistSchema>>;
type FieldName = Exclude<keyof WaitlistValues, "website">;

const empty: WaitlistValues = {
  owner_name: "",
  phone: "",
  business_name: "",
  business_type_id: "",
  governorate_id: "",
  address: "",
  website: "",
};

const formFields: FieldName[] = ["owner_name", "phone", "business_name", "business_type_id", "governorate_id", "address"];

/**
 * The sign-up form. It goes from the browser straight to the backend; a success replaces the form and moves the
 * count at the top of the section. Errors show under their field and go away as soon as the field is changed.
 */
export function WaitlistForm({ governorates, businessTypes, text }: WaitlistFormProps) {
  const [joined, setJoined] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<WaitlistValues>({ resolver: zodResolver(waitlistSchema(text.errors)), defaultValues: empty });

  /** The text for a rule the backend says a field broke (`required`, `min`, `max`, `format`, `exists`...). */
  function ruleMessage(field: FieldName, rule: string | undefined) {
    if (rule === "required") return text.errors.required;
    if (field === "phone") return text.errors.phone;
    if (field === "business_type_id" || field === "governorate_id") return text.errors.choose;
    if (field === "address") return rule === "max" ? text.errors.addressTooLong : text.errors.addressTooShort;
    if (rule === "min") return text.errors.tooShort;
    if (rule === "max") return text.errors.tooLong;
    return text.errors.invalid;
  }

  async function onSubmit(values: WaitlistValues) {
    const result = await joinWaitlist({
      owner_name: values.owner_name,
      // Checked by the schema, so never null here
      phone: normalizePhone(values.phone) ?? values.phone,
      business_name: values.business_name,
      business_type_id: Number(values.business_type_id),
      governorate_id: Number(values.governorate_id),
      address: values.address,
      website: values.website,
    });

    if (result.ok) {
      setJoined(true);
      window.dispatchEvent(new CustomEvent(joinedEvent, { detail: result.count }));
      return;
    }
    if (result.reason === "fields") {
      let shown = false;
      for (const field of formFields) {
        const rules = result.fields[field];
        if (!rules) continue;
        setError(field, { message: ruleMessage(field, rules[0]) }, { shouldFocus: !shown });
        shown = true;
      }
      if (shown) return;
    }
    setError("root", { message: result.reason === "rateLimited" ? text.errors.rateLimited : text.errors.failed });
  }

  if (joined) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-8 text-center">
        <span className={cn("mb-3 grid size-16 place-items-center rounded-2xl bg-amber text-ink", inkOutline)}>
          <Check aria-hidden weight="bold" className="size-8" />
        </span>
        <p className="text-2xl font-black text-fg">{text.success.title}</p>
        <p className="text-lg text-fg-muted">{text.success.text}</p>
        <button
          type="button"
          className={ctaButton("plain", "mt-5 h-12 px-6 text-base")}
          onClick={() => {
            reset(empty);
            setJoined(false);
          }}
        >
          {text.success.again}
        </button>
      </div>
    );
  }

  const types = businessTypes.map((type) => ({ value: String(type.id), label: type.name }));
  const places = governorates.map((place) => ({ value: String(place.id), label: place.name }));
  // Taller than the dashboard's fields
  const controlSize = "h-12 text-base";

  return (
    // While it is being sent the whole form is locked, so it can't go twice or change under the request
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="relative flex flex-col gap-5">
      <fieldset disabled={isSubmitting} className="flex flex-col gap-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-lg font-black text-fg">{text.title}</h3>
          <p className="text-sm text-fg-muted">{text.allRequired}</p>
        </div>

        {/* The three typed fields one per line, the two lists side by side (stacked on narrow phones) */}
        <div className="flex flex-col gap-5">
          <Field label={text.fields.ownerName} error={errors.owner_name?.message}>
            <Input
              required
              autoComplete="name"
              placeholder={text.fields.ownerNamePlaceholder}
              className={controlSize}
              {...register("owner_name")}
            />
          </Field>
          <Field label={text.fields.phone} error={errors.phone?.message}>
            <Input
              required
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder={text.fields.phonePlaceholder}
              className={`${controlSize} text-start`}
              {...register("phone")}
            />
          </Field>
          <Field label={text.fields.businessName} error={errors.business_name?.message}>
            <Input
              required
              autoComplete="organization"
              placeholder={text.fields.businessNamePlaceholder}
              className={controlSize}
              {...register("business_name")}
            />
          </Field>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={text.fields.businessType} error={errors.business_type_id?.message}>
            <Controller
              name="business_type_id"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  options={types}
                  placeholder={text.fields.choose}
                  disabled={isSubmitting}
                  size="lg"
                  className={controlSize}
                />
              )}
            />
          </Field>
          <Field label={text.fields.governorate} error={errors.governorate_id?.message}>
            <Controller
              name="governorate_id"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  options={places}
                  placeholder={text.fields.choose}
                  disabled={isSubmitting}
                  size="lg"
                  className={controlSize}
                />
              )}
            />
          </Field>
        </div>
        {/* Where the shop is, under its governorate: the team visits or calls before the launch */}
        <Field label={text.fields.address} error={errors.address?.message}>
          <Input
            required
            autoComplete="street-address"
            maxLength={addressMax}
            placeholder={text.fields.addressPlaceholder}
            className={controlSize}
            {...register("address")}
          />
        </Field>

        {/* For bots only: hidden from people and screen readers, and never reached with Tab. */}
        <div aria-hidden className="pointer-events-none absolute size-px overflow-hidden opacity-0">
          <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
        </div>

        {errors.root?.message && (
          <p role="alert" className="flex items-center gap-2 rounded-xl bg-danger-soft px-4 py-3 text-danger">
            <WarningCircle aria-hidden weight="fill" className="size-5 shrink-0" />
            {errors.root.message}
          </p>
        )}

        {/* The hero's amber button, locked with the form while it is sent */}
        <button
          type="submit"
          aria-busy={isSubmitting || undefined}
          className={ctaButton("accent", "w-full disabled:cursor-wait disabled:opacity-80")}
        >
          {isSubmitting ? text.submitting : text.submit}
        </button>
      </fieldset>

      <p className="-mt-1 flex items-center justify-center gap-1.5 text-sm text-fg-muted">
        <LockSimple aria-hidden weight="fill" className="size-4 shrink-0" />
        {text.privacy}
      </p>
    </form>
  );
}
