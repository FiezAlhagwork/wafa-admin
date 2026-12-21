"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { CharCounter, Field, FormDialog, Input, Select, Textarea, toast } from "@/components/ui";
import { useMerchantLookups } from "@/features/merchants/hooks";
import { handleFormError } from "@/lib/api/action-errors";
import { hasFieldError } from "@/lib/api/errors";
import { activeOptions } from "@/lib/options";
import { useAddWaitlistEntry } from "../hooks";
import { ADDRESS_MAX, waitlistEntrySchema, type WaitlistEntryInput, type WaitlistEntryValues } from "../schemas";

/** A shop added after a call or a visit. Mounted only while open, so the fields start empty every time. */
export function AddWaitlistDialog({ onClose }: { onClose: () => void }) {
  const add = useAddWaitlistEntry();
  // The same lists as the merchant filters (GET /admin/lookups, `view-merchants-and-customers`)
  const lookups = useMerchantLookups();
  const pending = add.isPending;

  const form = useForm<WaitlistEntryInput, unknown, WaitlistEntryValues>({
    resolver: zodResolver(waitlistEntrySchema),
    defaultValues: { business_name: "", owner_name: "", phone: "", business_type_id: "", governorate_id: "", address: "" },
  });
  const errors = form.formState.errors;
  const address = useWatch({ control: form.control, name: "address" });

  const submit = form.handleSubmit((values) =>
    add.mutate(
      {
        ...values,
        business_type_id: Number(values.business_type_id),
        governorate_id: Number(values.governorate_id),
      },
      {
        onSuccess: (entry) => {
          toast.success("أُضيف المحل إلى قائمة الانتظار", { description: entry.business_name });
          onClose();
        },
        onError: (error) => {
          if (!handleFormError(error, form.setError)) return;
          // The number is already on the list (from the website or the dashboard)
          if (hasFieldError(error, "phone", "taken")) {
            form.setError("phone", { type: "server", message: "هذا الرقم موجود في قائمة الانتظار" });
          }
        },
      },
    ),
  );

  const listsHint = lookups.isError ? "تعذّر تحميل القائمة. أغلق النافذة وحاول مرة أخرى." : undefined;

  return (
    <FormDialog
      title="إضافة محل لقائمة الانتظار"
      description="بعد اتصال أو زيارة. يُسجَّل باسمك في سجل التدقيق."
      busy={pending}
      submitLabel="إضافة المحل"
      onSubmit={submit}
      onClose={onClose}
    >
      <Field label="اسم المحل" required disabled={pending} error={errors.business_name?.message}>
        <Input autoComplete="off" maxLength={80} {...form.register("business_name")} />
      </Field>

      <Field label="اسم صاحب المحل" required disabled={pending} error={errors.owner_name?.message}>
        <Input autoComplete="off" maxLength={80} {...form.register("owner_name")} />
      </Field>

      <Field label="رقم الهاتف" required disabled={pending} error={errors.phone?.message}>
        <Input
          dir="ltr"
          type="tel"
          inputMode="tel"
          autoComplete="off"
          placeholder="0933123456"
          className="text-start"
          {...form.register("phone")}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          control={form.control}
          name="business_type_id"
          render={({ field }) => (
            <Field
              label="نوع النشاط"
              required
              disabled={pending || lookups.isPending}
              error={errors.business_type_id?.message}
              hint={listsHint}
            >
              <Select
                value={field.value}
                onValueChange={field.onChange}
                options={activeOptions(lookups.data?.business_types)}
                placeholder={lookups.isPending ? "جارٍ التحميل…" : "اختر النوع"}
              />
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="governorate_id"
          render={({ field }) => (
            <Field
              label="المحافظة"
              required
              disabled={pending || lookups.isPending}
              error={errors.governorate_id?.message}
              hint={listsHint}
            >
              <Select
                value={field.value}
                onValueChange={field.onChange}
                options={activeOptions(lookups.data?.governorates)}
                placeholder={lookups.isPending ? "جارٍ التحميل…" : "اختر المحافظة"}
              />
            </Field>
          )}
        />
      </div>

      <Field
        label="العنوان"
        required
        disabled={pending}
        error={errors.address?.message}
        hint={
          <CharCounter length={address.length} max={ADDRESS_MAX}>
            المنطقة أو الحي، والشارع، وأقرب معلم.
          </CharCounter>
        }
      >
        <Textarea rows={2} autoComplete="off" maxLength={ADDRESS_MAX} {...form.register("address")} />
      </Field>
    </FormDialog>
  );
}
