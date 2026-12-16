"use client";

import { useId, type FormEventHandler, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./Button";
import { Dialog } from "./Dialog";

type FormDialogProps = {
  title: ReactNode;
  description?: ReactNode;
  /** Locks the dialog: no closing, no Cancel, no Submit. Usually every pending mutation of the dialog. */
  busy?: boolean;
  /** The Submit spinner: only the save itself (an activation toggle locks the dialog without spinning Save). */
  saving?: boolean;
  submitLabel: ReactNode;
  /** `danger` for suspend, remove, delete. */
  tone?: "primary" | "danger";
  /** Blocks Submit for a reason of its own (e.g. waiting for a library the check needs). */
  submitDisabled?: boolean;
  /**
   * The form's submit (usually `form.handleSubmit(...)`). The dialog never closes itself: close it from the mutation's
   * onSuccess, so a failed request leaves it open with what was typed.
   */
  onSubmit: FormEventHandler<HTMLFormElement>;
  onClose: () => void;
  formClassName?: string;
  /** The fields. Nested confirmations can sit here too: they render in a portal, outside the form. */
  children: ReactNode;
};

/**
 * A dialog holding one form: the fields, then Cancel and Submit in the footer (Submit points at the form by id, so it
 * stays in the footer and Enter still submits). Mount it only while open, so the fields start fresh every time.
 */
export function FormDialog({
  title,
  description,
  busy = false,
  saving = busy,
  submitLabel,
  tone = "primary",
  submitDisabled = false,
  onSubmit,
  onClose,
  formClassName,
  children,
}: FormDialogProps) {
  const formId = useId();

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      size="md"
      sheet
      title={title}
      description={description}
      dismissible={!busy}
      footer={
        <>
          <Button variant="secondary" disabled={busy} onClick={onClose}>
            إلغاء
          </Button>
          <Button type="submit" form={formId} variant={tone} loading={saving} disabled={busy || submitDisabled}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={onSubmit} noValidate className={cn("flex flex-col gap-4", formClassName)}>
        {children}
      </form>
    </Dialog>
  );
}
