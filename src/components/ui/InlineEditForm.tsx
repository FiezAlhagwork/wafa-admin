"use client";

import type { FormEventHandler, KeyboardEvent, ReactNode } from "react";
import { Button } from "./Button";

type InlineEditFormProps = {
  /** Usually `mutation.isPending`: spins Save, locks Cancel and Esc. */
  saving: boolean;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onCancel: () => void;
  className?: string;
  children: ReactNode;
};

/**
 * A card's fields edited in place: the fields, then Cancel and Save. Esc cancels like Cancel does. Mount it only while
 * editing, so each edit starts from the stored values.
 */
export function InlineEditForm({ saving, onSubmit, onCancel, className, children }: InlineEditFormProps) {
  const cancelOnEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape" && !saving) onCancel();
  };

  return (
    <form onSubmit={onSubmit} onKeyDown={cancelOnEscape} noValidate className={className}>
      {children}
      <div className="flex justify-end gap-2 border-t border-divider pt-4">
        <Button variant="secondary" disabled={saving} onClick={onCancel}>
          إلغاء
        </Button>
        <Button type="submit" loading={saving}>
          حفظ
        </Button>
      </div>
    </form>
  );
}
