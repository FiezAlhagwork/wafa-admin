"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Field, InlineEditForm, Input, Textarea, toast } from "@/components/ui";
import { handleFormError } from "@/lib/api/action-errors";
import type { AdminPaymentAccount } from "@/lib/api/types";
import { submitChanges } from "@/lib/forms/changes";
import { useUpdatePaymentMethod } from "../hooks";
import { methodBody, methodFields, methodSchema, toMethodValues, type MethodValues } from "../payment-methods";

/** Mounted only while editing, so each edit starts from the stored values. */
export function PaymentMethodForm({ account, onDone }: { account: AdminPaymentAccount; onDone: () => void }) {
  const fields = methodFields[account.key];
  const update = useUpdatePaymentMethod();
  const form = useForm<MethodValues>({
    resolver: zodResolver(methodSchema(account)),
    defaultValues: toMethodValues(account),
  });

  const submit = form.handleSubmit((values) => {
    submitChanges(methodBody(account, values), {
      onEmpty: onDone,
      send: (body) =>
        update.mutate(
          { method: account.key, ...body },
          {
            onSuccess: () => {
              toast.success("تم حفظ طريقة الدفع", { description: account.name });
              onDone();
            },
            onError: (error) => handleFormError(error, form.setError),
          },
        ),
    });
  });

  const errors = form.formState.errors;
  const saving = update.isPending;

  return (
    <InlineEditForm
      saving={saving}
      onSubmit={submit}
      onCancel={onDone}
      className="flex flex-col gap-4 border-t border-divider px-4 py-4"
    >
      <Field
        label={fields.accountLabel}
        error={errors.account?.message}
        hint={account.is_active ? "مطلوب ما دامت الطريقة فعّالة." : "اتركه فارغاً لمسحه."}
        disabled={saving}
      >
        <Input dir="ltr" autoFocus autoComplete="off" {...form.register("account")} />
      </Field>
      {fields.recipient && (
        <Field label="اسم المستلم" error={errors.recipient_name?.message} disabled={saving}>
          <Input autoComplete="off" {...form.register("recipient_name")} />
        </Field>
      )}
      <Field
        label="ملاحظة للتاجر"
        error={errors.note?.message}
        hint="تعليمات قصيرة تظهر مع الطريقة، مثل «اكتب رقم الحوالة في المرجع». حتى 500 حرف."
        disabled={saving}
      >
        <Textarea rows={2} {...form.register("note")} />
      </Field>
      <Field
        label="ترتيب الظهور"
        error={errors.sort_order?.message}
        hint="الأصغر يظهر أولاً."
        required
        disabled={saving}
      >
        <Input
          dir="ltr"
          inputMode="numeric"
          autoComplete="off"
          className="sm:max-w-32"
          {...form.register("sort_order")}
        />
      </Field>
    </InlineEditForm>
  );
}
