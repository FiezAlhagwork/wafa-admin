"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { WarningCircle } from "@phosphor-icons/react/ssr";
import { Controller, useForm } from "react-hook-form";
import { ActivationSection, Field, FormDialog, Input, RadioGroup, toast } from "@/components/ui";
import { handleFormError, toastActionError } from "@/lib/api/action-errors";
import { hasFieldError } from "@/lib/api/errors";
import type { AdminUser, UpdateAdminUserBody } from "@/lib/api/types";
import { useAdmin } from "@/lib/auth/admin-provider";
import { submitChanges } from "@/lib/forms/changes";
import { useConfirmAction } from "@/lib/hooks/useConfirmAction";
import { useCreateAdminUser, useDeactivateAdminUser, useUpdateAdminUser } from "../hooks";
import { roleOptions } from "../labels";
import { adminUserSchema, type AdminUserFormValues } from "../schemas";

type AdminUserFormDialogProps = {
  /** `"new"` adds an account; an account edits it. */
  target: "new" | AdminUser;
  onClose: () => void;
};

/** Add and edit share one dialog. Mounted only while open, so the fields never carry over to the next account. */
export function AdminUserFormDialog({ target, onClose }: AdminUserFormDialogProps) {
  const user = target === "new" ? null : target;
  const { user: signedIn } = useAdmin();
  const isSelf = user !== null && user.id === signedIn.id;
  const confirm = useConfirmAction<"deactivate" | "reactivate">();

  const create = useCreateAdminUser();
  const update = useUpdateAdminUser();
  const reactivate = useUpdateAdminUser();
  const deactivate = useDeactivateAdminUser();
  const saving = create.isPending || update.isPending;
  const busy = saving || reactivate.isPending || deactivate.isPending;

  const form = useForm<AdminUserFormValues>({
    resolver: zodResolver(adminUserSchema),
    defaultValues: { name: user?.name ?? "", email: user?.email ?? "", role: user?.role },
  });

  const onError = (error: unknown) => {
    // The server refuses a change of the signed-in account's own role or activation with `fields.admin_user`
    if (hasFieldError(error, "admin_user")) {
      toast.error("لا يمكنك تغيير دور حسابك أو تعطيله");
      return;
    }
    handleFormError(error, form.setError);
  };

  const submit = form.handleSubmit((values) => {
    if (!user) {
      create.mutate(values, {
        onSuccess: () => {
          toast.success("تمت إضافة الحساب", {
            description: "يرتبط تلقائياً عندما يدخل صاحب البريد إلى اللوحة بنفس هذا البريد.",
          });
          onClose();
        },
        onError,
      });
      return;
    }

    // Only what changed: the server refuses `email` once the account is linked, even with the same value
    const changes: UpdateAdminUserBody = {};
    if (values.name !== user.name) changes.name = values.name;
    if (values.role !== user.role) changes.role = values.role;
    if (!user.linked && values.email !== user.email) changes.email = values.email;
    submitChanges(changes, {
      onEmpty: onClose,
      send: (body) =>
        update.mutate(
          { id: user.id, ...body },
          {
            onSuccess: () => {
              toast.success("تم حفظ التعديلات");
              onClose();
            },
            onError,
          },
        ),
    });
  });

  const setActive = (isActive: boolean) => {
    if (!user) return;
    const callbacks = {
      onSuccess: () => {
        if (isActive) toast.success("تمت إعادة تفعيل الحساب");
        else toast.success("تم تعطيل الحساب", { description: "لن يتمكن من الدخول إلى اللوحة." });
        confirm.close();
        onClose();
      },
      onError: (error: unknown) => {
        toastActionError(error);
        confirm.close();
      },
    };
    if (isActive) reactivate.mutate({ id: user.id, is_active: true }, callbacks);
    else deactivate.mutate(user.id, callbacks);
  };

  const errors = form.formState.errors;

  return (
    <FormDialog
      title={user ? "تعديل الحساب" : "إضافة حساب إدارة"}
      description={user ? undefined : "اكتب بريد الشخص كما سيدخل به إلى اللوحة. يرتبط الحساب تلقائياً عند أول دخول."}
      busy={busy}
      saving={saving}
      submitLabel={user ? "حفظ" : "إضافة الحساب"}
      onSubmit={submit}
      onClose={onClose}
    >
      <Field label="الاسم" error={errors.name?.message} required disabled={busy}>
        <Input autoComplete="off" {...form.register("name")} />
      </Field>

      <Field
        label="البريد الإلكتروني"
        error={errors.email?.message}
        required
        disabled={busy || user?.linked}
        hint={user?.linked ? "الحساب مرتبط بهذا البريد ولا يمكن تغييره." : undefined}
      >
        <Input dir="ltr" inputMode="email" autoComplete="off" {...form.register("email")} />
      </Field>

      <Controller
        control={form.control}
        name="role"
        render={({ field, fieldState }) => (
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-fg">
              الدور
              <span className="ms-0.5 text-danger" aria-hidden>
                *
              </span>
            </span>
            <RadioGroup
              label="الدور"
              value={field.value ?? null}
              onValueChange={field.onChange}
              options={roleOptions}
              disabled={busy || isSelf}
            />
            {isSelf && <p className="text-sm text-fg-muted">لا يمكنك تغيير دور حسابك. اطلب ذلك من مدير عام آخر.</p>}
            {fieldState.error && (
              <p className="flex items-center gap-1 text-sm text-danger">
                <WarningCircle aria-hidden className="size-4 shrink-0" weight="fill" />
                {fieldState.error.message}
              </p>
            )}
          </div>
        )}
      />

      {user && (
        <ActivationSection
          active={user.is_active}
          busy={busy}
          pending={reactivate.isPending || deactivate.isPending}
          confirm={confirm}
          onConfirm={setActive}
          deactivate={{
            heading: "تعطيل الحساب",
            text: isSelf
              ? "لا يمكنك تعطيل حسابك."
              : "لن يتمكن من الدخول إلى اللوحة، ويبقى سجل التدقيق يدل على ما فعله. يمكن إعادة تفعيله لاحقاً.",
            button: "تعطيل الحساب",
            disabled: isSelf,
            confirmTitle: "تعطيل هذا الحساب؟",
            confirmDescription: `${user.name} لن يتمكن من الدخول إلى اللوحة. يمكنك إعادة تفعيله لاحقاً.`,
          }}
          reactivate={{
            heading: "الحساب معطّل",
            text: "لا يستطيع الدخول إلى اللوحة حتى تُعيد تفعيله.",
            button: "إعادة التفعيل",
            confirmTitle: "إعادة تفعيل هذا الحساب؟",
            confirmDescription: `${user.name} سيتمكن من الدخول إلى اللوحة من جديد بدوره الحالي.`,
          }}
        />
      )}
    </FormDialog>
  );
}
