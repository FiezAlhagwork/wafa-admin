"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Field, Input, Notice, ReasonDialog, Select } from "@/components/ui";
import type { UpdateMerchantIdentityBody } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { submitChanges } from "@/lib/forms/changes";
import { activeOptions } from "@/lib/options";
import { useMerchantLookups, useUpdateMerchantIdentity } from "../hooks";
import { identitySchema, type IdentityFormValues } from "../schemas";
import { actionCallbacks, useOpenedAt, type DialogProps } from "./merchant-actions";

const WEEK_MS = 7 * 86_400_000;

export function EditIdentityDialog({ merchant, onClose }: DialogProps) {
  const update = useUpdateMerchantIdentity();
  // From GET /admin/lookups (`view-merchants-and-customers`), so every role that edits the identity can change the type
  const lookups = useMerchantLookups();

  const currentType = String(merchant.business_type.id);
  const form = useForm<IdentityFormValues>({
    resolver: zodResolver(identitySchema),
    defaultValues: { business_name: merchant.business_name, business_type_id: currentType, reason: "" },
  });
  const reason = useWatch({ control: form.control, name: "reason" });
  const errors = form.formState.errors;
  const pending = update.isPending;

  // Active types, plus the merchant's own even if it was deactivated since (so the field never shows blank)
  const typeOptions = activeOptions(lookups.data?.business_types, merchant.business_type);

  const openedAt = useOpenedAt();
  const registeredLongAgo = openedAt - Date.parse(merchant.registered_at) > WEEK_MS;

  const submit = form.handleSubmit((values) => {
    // Only what changed
    const changes: Omit<UpdateMerchantIdentityBody, "reason"> = {};
    if (values.business_name !== merchant.business_name) changes.business_name = values.business_name;
    if (values.business_type_id !== currentType) changes.business_type_id = Number(values.business_type_id);
    submitChanges(changes, {
      // Nothing to send, but a reason was typed: say so instead of closing as if it was saved
      onEmpty: () => form.setError("business_name", { message: "لم يتغيّر شيء: عدّل الاسم أو النوع" }),
      send: (body) =>
        update.mutate(
          { id: merchant.id, ...body, reason: values.reason },
          actionCallbacks({ success: "تم حفظ بيانات النشاط", setError: form.setError, onClose }),
        ),
    });
  });

  return (
    <ReasonDialog
      title="تعديل بيانات النشاط"
      description="لتصحيح اسم النشاط أو نوعه. يظهر التعديل للتاجر وزبائنه."
      confirmLabel="حفظ"
      loading={pending}
      onClose={onClose}
      onSubmit={submit}
      reasonProps={form.register("reason")}
      reasonLength={reason.length}
      reasonError={errors.reason?.message}
    >
      {registeredLongAgo && (
        <Notice tone="warning">
          سُجّل هذا التاجر قبل أكثر من أسبوع ({formatDate(merchant.registered_at)}). تأكّد أن التعديل تصحيح وليس تغييراً
          لهوية النشاط.
        </Notice>
      )}

      <Field label="اسم النشاط" required disabled={pending} error={errors.business_name?.message}>
        <Input autoComplete="off" maxLength={80} {...form.register("business_name")} />
      </Field>

      <Controller
        control={form.control}
        name="business_type_id"
        render={({ field }) => (
          <Field
            label="نوع النشاط"
            disabled={pending || lookups.isPending}
            error={errors.business_type_id?.message}
            hint={lookups.isError ? "تعذّر تحميل قائمة الأنواع، فيبقى النوع الحالي." : undefined}
          >
            <Select value={field.value} onValueChange={field.onChange} options={typeOptions} />
          </Field>
        )}
      />
    </ReasonDialog>
  );
}
