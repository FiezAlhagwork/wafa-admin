"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CurrencyDollar, WarningCircle } from "@phosphor-icons/react/ssr";
import { useForm, useWatch, type UseFormSetError } from "react-hook-form";
import { ActivationSection, Field, FormDialog, Input, Notice, toast } from "@/components/ui";
import { toastActionError } from "@/lib/api/action-errors";
import { fieldErrors, fieldRuleMessage } from "@/lib/api/errors";
import type { AdminPackage, PackageDuration } from "@/lib/api/types";
import { formatNumber } from "@/lib/format";
import { submitChanges } from "@/lib/forms/changes";
import { useConfirmAction } from "@/lib/hooks/useConfirmAction";
import { useCreatePackage, useUpdatePackage } from "../hooks";
import { pendingChanges, priceText, toCreateBody, toUpdateBody } from "../body";
import { durationLabels, durations } from "../labels";
import { packageSchema, priceField, type PackageFormValues } from "../schemas";

/**
 * Puts the server's 422 next to the right field. `prices.N.price_usd` points at the N-th price *sent*, so it is mapped
 * back to its duration through the body that was sent. Returns false when there was nothing to show (not a 422).
 */
function applyPackageErrors(
  error: unknown,
  setError: UseFormSetError<PackageFormValues>,
  sentPrices: { duration_months: PackageDuration }[] | undefined,
): boolean {
  const fields = fieldErrors(error);
  if (!fields) return false;

  const own = new Set<string>(["name", "cards_limit", "weekly_campaigns_limit", "sort_order"]);
  for (const [name, rules] of Object.entries(fields)) {
    const message = fieldRuleMessage(rules);
    const price = /^prices\.(\d+)/.exec(name);
    const months = price ? sentPrices?.[Number(price[1])]?.duration_months : undefined;
    if (months) setError(priceField(months), { type: "server", message });
    else if (own.has(name)) setError(name as keyof PackageFormValues, { type: "server", message });
    else setError("root", { type: "server", message: name.startsWith("prices") ? "تحقّق من الأسعار" : message });
  }
  return true;
}

type PackageFormDialogProps = {
  /** `"new"` adds a package; a package edits it. */
  target: "new" | AdminPackage;
  onClose: () => void;
};

/** Add and edit share one dialog. Mounted only while open, so the fields never carry over to the next package. */
export function PackageFormDialog({ target, onClose }: PackageFormDialogProps) {
  const pkg = target === "new" ? null : target;
  const confirm = useConfirmAction<"deactivate" | "reactivate">();

  const create = useCreatePackage();
  const update = useUpdatePackage();
  const toggle = useUpdatePackage();
  const saving = create.isPending || update.isPending;
  const busy = saving || toggle.isPending;

  const form = useForm<PackageFormValues>({
    resolver: zodResolver(packageSchema),
    defaultValues: {
      name: pkg?.name ?? "",
      cards_limit: pkg ? String(pkg.cards_limit) : "",
      weekly_campaigns_limit: pkg ? String(pkg.weekly_campaigns_limit) : "",
      sort_order: pkg ? String(pkg.sort_order) : "",
      price_1: priceText(pkg, 1),
      price_3: priceText(pkg, 3),
      price_12: priceText(pkg, 12),
    },
  });
  const values = useWatch({ control: form.control });
  const changes = pkg ? pendingChanges(pkg, { ...form.getValues(), ...values } as PackageFormValues) : null;

  const submit = form.handleSubmit((formValues) => {
    if (!pkg) {
      const body = toCreateBody(formValues);
      create.mutate(body, {
        onSuccess: (created) => {
          toast.success("تمت إضافة الباقة", {
            description: created.is_active ? "تظهر الآن للتجار في التطبيق." : undefined,
          });
          onClose();
        },
        onError: (error) => {
          if (!applyPackageErrors(error, form.setError, body.prices)) toastActionError(error);
        },
      });
      return;
    }

    submitChanges(toUpdateBody(pkg, formValues), {
      onEmpty: onClose,
      send: (body) =>
        update.mutate(
          { id: pkg.id, ...body },
          {
            onSuccess: () => {
              toast.success("تم حفظ الباقة");
              onClose();
            },
            onError: (error) => {
              if (!applyPackageErrors(error, form.setError, body.prices)) toastActionError(error);
            },
          },
        ),
    });
  });

  const setActive = (isActive: boolean) => {
    if (!pkg) return;
    toggle.mutate(
      { id: pkg.id, is_active: isActive },
      {
        onSuccess: () => {
          toast.success(isActive ? "تمت إعادة تفعيل الباقة" : "تم تعطيل الباقة", {
            description: isActive ? "تظهر من جديد للتجار في التطبيق." : "لم تعد تظهر للاشتراكات الجديدة.",
          });
          confirm.close();
          onClose();
        },
        onError: (error) => {
          toastActionError(error);
          confirm.close();
        },
      },
    );
  };

  const errors = form.formState.errors;

  return (
    <FormDialog
      title={pkg ? `تعديل باقة ${pkg.name}` : "إضافة باقة"}
      description={pkg ? undefined : "تظهر الباقة الفعّالة للتجار في التطبيق فور إضافتها."}
      busy={busy}
      saving={saving}
      submitLabel={pkg ? "حفظ" : "إضافة الباقة"}
      onSubmit={submit}
      onClose={onClose}
      formClassName="gap-5"
    >
      <Field label="اسم الباقة" error={errors.name?.message} required disabled={busy}>
        <Input autoComplete="off" {...form.register("name")} />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="عدد البطاقات" error={errors.cards_limit?.message} hint="من 1 إلى 20" required disabled={busy}>
          <Input dir="ltr" inputMode="numeric" autoComplete="off" {...form.register("cards_limit")} />
        </Field>
        <Field
          label="الحملات الأسبوعية"
          error={errors.weekly_campaigns_limit?.message}
          hint="0 يعني بدون حملات"
          required
          disabled={busy}
        >
          <Input dir="ltr" inputMode="numeric" autoComplete="off" {...form.register("weekly_campaigns_limit")} />
        </Field>
      </div>

      <Field
        label="ترتيب الظهور"
        error={errors.sort_order?.message}
        hint="الأصغر يظهر أولاً في التطبيق."
        disabled={busy}
      >
        <Input
          dir="ltr"
          inputMode="numeric"
          autoComplete="off"
          className="sm:max-w-40"
          {...form.register("sort_order")}
        />
      </Field>

      <fieldset className="flex flex-col gap-3 rounded-xl border border-border p-4">
        <legend className="px-1 text-sm font-bold text-fg">الأسعار بالدولار</legend>
        <p className="-mt-1 text-sm text-fg-muted">اترك المدة فارغة إذا لا تريد بيعها بهذه الباقة.</p>
        {errors.root?.message && (
          <p role="alert" className="flex items-center gap-1 text-sm text-danger">
            <WarningCircle aria-hidden className="size-4 shrink-0" weight="fill" />
            {errors.root.message}
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-3">
          {durations.map((months) => (
            <Field
              key={months}
              label={durationLabels[months]}
              error={errors[priceField(months)]?.message}
              disabled={busy}
            >
              <Input
                dir="ltr"
                inputMode="decimal"
                autoComplete="off"
                placeholder="—"
                startIcon={<CurrencyDollar />}
                {...form.register(priceField(months))}
              />
            </Field>
          ))}
        </div>
      </fieldset>

      {changes?.limits && pkg && (
        <Notice tone={pkg.merchants_count > 0 ? "warning" : undefined}>
          {pkg.merchants_count > 0
            ? `تغيير الحدود يطبَّق فوراً على ${formatNumber(pkg.merchants_count)} تاجر على هذه الباقة.`
            : "لا يوجد تجار على هذه الباقة حالياً، فلا يتأثر أحد بتغيير الحدود."}
        </Notice>
      )}
      {changes?.prices && <Notice>السعر الجديد يطبَّق على الدفعات القادمة فقط، والدفعات المرسلة تبقى بسعرها.</Notice>}

      {pkg && (
        <ActivationSection
          active={pkg.is_active}
          busy={busy}
          pending={toggle.isPending}
          confirm={confirm}
          onConfirm={setActive}
          deactivate={{
            heading: "تعطيل الباقة",
            text: "تختفي من التطبيق فلا يشترك بها أحد جديد، ويبقى المشتركون الحاليون عليها. لا تُحذف الباقات.",
            button: "تعطيل الباقة",
            confirmTitle: "تعطيل هذه الباقة؟",
            confirmDescription: `«${pkg.name}» لن تظهر للاشتراكات الجديدة. المشتركون الحاليون يبقون عليها.`,
          }}
          reactivate={{
            heading: "الباقة معطّلة",
            text: "لا تظهر للتجار في التطبيق حتى تُعيد تفعيلها.",
            button: "إعادة التفعيل",
            confirmTitle: "إعادة تفعيل هذه الباقة؟",
            confirmDescription: `«${pkg.name}» ستظهر من جديد للتجار في التطبيق بأسعارها الحالية.`,
          }}
        />
      )}
    </FormDialog>
  );
}
