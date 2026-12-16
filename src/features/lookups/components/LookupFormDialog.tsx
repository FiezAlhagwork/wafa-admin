"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { ActivationSection, Field, FormDialog, Input, Notice, Spinner, toast } from "@/components/ui";
import { handleFormError, toastActionError } from "@/lib/api/action-errors";
import type { AdminLookup, UpdateLookupBody } from "@/lib/api/types";
import { cn } from "@/lib/cn";
import { submitChanges } from "@/lib/forms/changes";
import { useConfirmAction } from "@/lib/hooks/useConfirmAction";
import { usePhosphor, useCreateLookup, useUpdateLookup } from "../hooks";
import { ICON_KEY_PATTERN } from "../icon-key";
import { kindText, type LookupKind } from "../kinds";
import { lookupSchema, type LookupFormValues } from "../schemas";
import type { CreateLookupBody } from "../services";
import { PhosphorIcon } from "./PhosphorIcon";

const NO_ICON = "لا توجد أيقونة بهذا الاسم في Phosphor";

type LookupFormDialogProps = {
  kind: LookupKind;
  /** `"new"` adds one; an entry edits it. */
  target: "new" | AdminLookup;
  onClose: () => void;
};

/** The live preview beside the key field: the icon as merchants will see it, or why there is none. */
function KeyPreview({ iconKey }: { iconKey: string }) {
  const library = usePhosphor();
  const key = iconKey.trim();
  const found = key && library.data ? library.data.iconByKey(key) !== null : false;

  let note: string | null = null;
  if (!key) note = "اكتب الاسم لترى الأيقونة";
  else if (library.isPending) note = null;
  else if (library.isError) note = "تعذّر تحميل المعاينة، ويتحقق الخادم من الاسم عند الحفظ";
  else if (!found) note = ICON_KEY_PATTERN.test(key) ? NO_ICON : null;

  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-neutral-50 p-3">
      <span
        className={cn(
          "flex size-14 shrink-0 items-center justify-center rounded-2xl",
          found ? "bg-amber-soft text-ink" : "border-2 border-dashed border-border-strong text-fg-subtle",
        )}
      >
        {key && library.isPending ? <Spinner size="sm" /> : found && <PhosphorIcon iconKey={key} className="size-7" />}
      </span>
      <p aria-live="polite" className={cn("text-sm", found ? "text-success" : "text-fg-muted")}>
        {found ? "هذه الأيقونة كما ستظهر على البطاقة" : note}
      </p>
    </div>
  );
}

/** Add and edit share one dialog. Mounted only while open, so the fields never carry over to the next entry. */
export function LookupFormDialog({ kind, target, onClose }: LookupFormDialogProps) {
  const item = target === "new" ? null : target;
  const text = kindText[kind];
  const withKey = text.hasKey && !item;
  const confirm = useConfirmAction<"deactivate" | "reactivate">();

  const create = useCreateLookup();
  const update = useUpdateLookup();
  const toggle = useUpdateLookup();
  const library = usePhosphor();
  const saving = create.isPending || update.isPending;
  const busy = saving || toggle.isPending;

  const form = useForm<LookupFormValues>({
    resolver: zodResolver(lookupSchema(withKey)),
    defaultValues: { name: item?.name ?? "", key: "", sort_order: item ? String(item.sort_order) : "" },
  });
  const iconKey = useWatch({ control: form.control, name: "key" });
  const errors = form.formState.errors;

  const onSaveError = (error: unknown) => {
    handleFormError(error, form.setError);
  };

  const submit = form.handleSubmit((values) => {
    const sortOrder = values.sort_order === "" ? undefined : Number(values.sort_order);

    if (!item) {
      // The library decides whether the icon exists; if it failed to load, the server checks the key on its own
      if (withKey && library.data && !library.data.iconByKey(values.key)) {
        form.setError("key", { type: "manual", message: NO_ICON });
        return;
      }
      const body: CreateLookupBody = { name: values.name, ...(withKey && { key: values.key }) };
      if (sortOrder !== undefined) body.sort_order = sortOrder;
      create.mutate(
        { kind, ...body },
        {
          onSuccess: (created) => {
            toast.success(text.created, { description: created.is_active ? text.createdDescription : undefined });
            onClose();
          },
          onError: onSaveError,
        },
      );
      return;
    }

    // Only what changed; an emptied order keeps the current one (the API takes no "no order")
    const body: UpdateLookupBody = {};
    if (values.name !== item.name) body.name = values.name;
    if (sortOrder !== undefined && sortOrder !== item.sort_order) body.sort_order = sortOrder;
    submitChanges(body, {
      onEmpty: onClose,
      send: (changes) =>
        update.mutate(
          { kind, id: item.id, ...changes },
          {
            onSuccess: () => {
              toast.success(text.saved);
              onClose();
            },
            onError: onSaveError,
          },
        ),
    });
  });

  const setActive = (isActive: boolean) => {
    if (!item) return;
    const done = isActive ? text.reactivate : text.deactivate;
    toggle.mutate(
      { kind, id: item.id, is_active: isActive },
      {
        onSuccess: () => {
          toast.success(done.done, { description: done.doneDescription });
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

  // Adding an icon waits for the library, so the check above has its answer (unless loading it failed)
  const waitingForLibrary = withKey && library.isPending;

  return (
    <FormDialog
      title={item ? text.editTitle(item.name) : text.createTitle}
      description={item ? undefined : text.createDescription}
      busy={busy}
      saving={saving}
      submitLabel={item ? "حفظ" : text.add}
      submitDisabled={waitingForLibrary}
      onSubmit={submit}
      onClose={onClose}
      formClassName="gap-5"
    >
      {text.hasKey &&
        (withKey ? (
          <div className="flex flex-col gap-3">
            <Field
              label="اسم الأيقونة في Phosphor"
              error={errors.key?.message}
              required
              disabled={busy}
              hint={
                <>
                  ابحث عن الاسم في{" "}
                  <a
                    href="https://phosphoricons.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-brand underline underline-offset-2"
                  >
                    phosphoricons.com
                  </a>
                  . لا يمكن تغييره بعد الإضافة.
                </>
              }
            >
              <Input
                dir="ltr"
                autoComplete="off"
                spellCheck={false}
                placeholder="fork-knife"
                {...form.register("key")}
              />
            </Field>
            <KeyPreview iconKey={iconKey} />
          </div>
        ) : (
          item?.key && (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-neutral-50 p-3">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-amber-soft text-ink">
                <PhosphorIcon iconKey={item.key} className="size-7" />
              </span>
              <div className="flex min-w-0 flex-col">
                <span className="text-xs text-fg-muted">اسم الأيقونة في Phosphor (لا يتغيّر)</span>
                <span dir="ltr" className="truncate text-end font-medium text-fg">
                  {item.key}
                </span>
              </div>
            </div>
          )
        ))}

      <Field label={text.nameLabel} error={errors.name?.message} hint={text.nameHint} required disabled={busy}>
        <Input autoComplete="off" {...form.register("name")} />
      </Field>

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

      {item && (
        <ActivationSection
          active={item.is_active}
          busy={busy}
          pending={toggle.isPending}
          confirm={confirm}
          onConfirm={setActive}
          deactivate={{
            heading: text.deactivate.heading,
            text: text.deactivate.text,
            button: text.deactivate.button,
            confirmTitle: `${text.deactivate.button}؟`,
            confirmDescription: text.deactivate.confirm(item.name),
          }}
          reactivate={{
            heading: text.reactivate.heading,
            text: text.reactivate.text,
            button: "إعادة التفعيل",
            confirmTitle: "إعادة التفعيل؟",
            confirmDescription: text.reactivate.confirm(item.name),
          }}
        />
      )}
      {withKey && library.isError && <Notice>تعذّر تحميل مكتبة الأيقونات، فلا معاينة الآن.</Notice>}
    </FormDialog>
  );
}
