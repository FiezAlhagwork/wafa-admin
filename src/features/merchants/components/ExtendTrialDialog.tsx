"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Button, Field, Input, ReasonDialog } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { useExtendTrial } from "../hooks";
import { extendTrialSchema, type ExtendTrialFormInput, type ExtendTrialFormValues } from "../schemas";
import { actionCallbacks, useOpenedAt, type DialogProps } from "./merchant-actions";

const quickDays = [7, 14, 30];

export function ExtendTrialDialog({ merchant, onClose }: DialogProps) {
  const extend = useExtendTrial();
  const form = useForm<ExtendTrialFormInput, unknown, ExtendTrialFormValues>({
    resolver: zodResolver(extendTrialSchema),
    defaultValues: { days: "", reason: "" },
  });
  const [reason, days] = useWatch({ control: form.control, name: ["reason", "days"] });
  const errors = form.formState.errors;
  const pending = extend.isPending;

  const endsAt = merchant.subscription_ends_at;
  const openedAt = useOpenedAt();
  const ended = endsAt === null || Date.parse(endsAt) < openedAt;

  const submit = form.handleSubmit((values) =>
    extend.mutate(
      { id: merchant.id, days: values.days, reason: values.reason },
      actionCallbacks({
        success: "تم تمديد التجربة",
        description: `أُضيف ${values.days} يوماً.`,
        setError: form.setError,
        onClose,
      }),
    ),
  );

  return (
    <ReasonDialog
      title="تمديد التجربة"
      description={
        ended
          ? "التجربة منتهية: تُحسب الأيام من اليوم ويعود التاجر إلى «تجربة»."
          : `تنتهي التجربة ${formatDate(endsAt)}، وتُضاف الأيام بعد هذا التاريخ.`
      }
      confirmLabel="تمديد"
      loading={pending}
      onClose={onClose}
      onSubmit={submit}
      reasonProps={form.register("reason")}
      reasonLength={reason.length}
      reasonError={errors.reason?.message}
    >
      <Field label="عدد الأيام" required disabled={pending} error={errors.days?.message} hint="من 1 إلى 90 يوماً.">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            dir="ltr"
            inputMode="numeric"
            autoComplete="off"
            className="w-28 text-center tabular-nums"
            {...form.register("days")}
          />
          {quickDays.map((value) => (
            <Button
              key={value}
              size="sm"
              variant="secondary"
              disabled={pending}
              aria-pressed={days === String(value)}
              className="aria-pressed:border-brand aria-pressed:bg-brand-soft aria-pressed:text-brand"
              onClick={() => form.setValue("days", String(value), { shouldValidate: form.formState.isSubmitted })}
            >
              {value} يوماً
            </Button>
          ))}
        </div>
      </Field>
    </ReasonDialog>
  );
}
