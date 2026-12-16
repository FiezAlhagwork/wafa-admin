"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle, WarningCircle } from "@phosphor-icons/react/ssr";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Button, Field, Input, Select } from "@/components/ui";
import { ctaButton } from "@/site/home/styles";
import { joinWaitlist, type Lookup } from "./service";

/** Every text the form shows, from messages/*.json (the browser has no messages of its own). */
export type WaitlistFormText = {
  fields: {
    ownerName: string;
    phone: string;
    phoneHint: string;
    businessName: string;
    businessType: string;
    governorate: string;
    choose: string;
  };
  submit: string;
  errors: {
    required: string;
    tooShort: string;
    tooLong: string;
    phone: string;
    choose: string;
    invalid: string;
    rateLimited: string;
    failed: string;
  };
  success: { title: string; text: string; again: string };
};

type WaitlistFormProps = {
  governorates: Lookup[];
  businessTypes: Lookup[];
  text: WaitlistFormText;
};

/** A Syrian mobile number, as the backend takes it: 09XXXXXXXX or +9639XXXXXXXX. */
const mobile = /^(?:\+963|0)9\d{8}$/;
/** Spaces and dashes people type inside a number. */
const separators = /[\s-]/g;

function waitlistSchema(errors: WaitlistFormText["errors"]) {
  const name = z.string().trim().min(1, errors.required).min(2, errors.tooShort);
  return z.object({
    owner_name: name,
    business_name: name,
    phone: z
      .string()
      .trim()
      .min(1, errors.required)
      .refine((value) => mobile.test(value.replace(separators, "")), errors.phone),
    business_type_id: z.string().min(1, errors.choose),
    governorate_id: z.string().min(1, errors.choose),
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
  website: "",
};

const formFields: FieldName[] = ["owner_name", "phone", "business_name", "business_type_id", "governorate_id"];

/** The sign-up form. It goes from the browser straight to the backend; the answer replaces the form. */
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

  /** The text for a rule the backend says a field broke. */
  function ruleMessage(field: FieldName, rule: string | undefined) {
    if (rule === "required") return text.errors.required;
    if (field === "phone") return text.errors.phone;
    if (field === "business_type_id" || field === "governorate_id") return text.errors.choose;
    if (rule === "min") return text.errors.tooShort;
    if (rule === "max") return text.errors.tooLong;
    return text.errors.invalid;
  }

  async function onSubmit(values: WaitlistValues) {
    const result = await joinWaitlist({
      owner_name: values.owner_name,
      phone: values.phone.replace(separators, ""),
      business_name: values.business_name,
      business_type_id: Number(values.business_type_id),
      governorate_id: Number(values.governorate_id),
      website: values.website,
    });

    if (result.ok) {
      setJoined(true);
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
      <div role="status" className="flex flex-col items-center gap-4 py-8 text-center">
        <CheckCircle aria-hidden weight="fill" className="size-16 text-success" />
        <p className="text-2xl font-black text-fg">{text.success.title}</p>
        <p className="text-lg text-fg-muted">{text.success.text}</p>
        <Button
          variant="ghost"
          size="lg"
          className="mt-2 text-brand"
          onClick={() => {
            reset(empty);
            setJoined(false);
          }}
        >
          {text.success.again}
        </Button>
      </div>
    );
  }

  const types = businessTypes.map((type) => ({ value: String(type.id), label: type.name }));
  const places = governorates.map((place) => ({ value: String(place.id), label: place.name }));
  const controlSize = "h-12 text-base";

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="relative flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={text.fields.ownerName} error={errors.owner_name?.message} required>
          <Input autoComplete="name" className={controlSize} {...register("owner_name")} />
        </Field>
        <Field label={text.fields.phone} hint={text.fields.phoneHint} error={errors.phone?.message} required>
          <Input type="tel" inputMode="tel" autoComplete="tel" dir="ltr" className={controlSize} {...register("phone")} />
        </Field>
        <Field
          label={text.fields.businessName}
          error={errors.business_name?.message}
          required
          className="sm:col-span-2"
        >
          <Input autoComplete="organization" className={controlSize} {...register("business_name")} />
        </Field>
        <Field label={text.fields.businessType} error={errors.business_type_id?.message} required>
          <Controller
            name="business_type_id"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={field.onChange}
                options={types}
                placeholder={text.fields.choose}
                className={controlSize}
              />
            )}
          />
        </Field>
        <Field label={text.fields.governorate} error={errors.governorate_id?.message} required>
          <Controller
            name="governorate_id"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={field.onChange}
                options={places}
                placeholder={text.fields.choose}
                className={controlSize}
              />
            )}
          />
        </Field>
      </div>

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

      <Button type="submit" loading={isSubmitting} className={ctaButton("accent", "h-14 w-full")}>
        {text.submit}
      </Button>
    </form>
  );
}
