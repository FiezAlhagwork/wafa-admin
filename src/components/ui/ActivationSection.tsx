"use client";

import type { ReactNode } from "react";
import type { ConfirmAction } from "@/lib/hooks/useConfirmAction";
import { Button } from "./Button";
import { ConfirmDialog } from "./ConfirmDialog";

type Step = {
  heading: string;
  text: ReactNode;
  /** The section's button, and the confirmation's button unless `confirmLabel` says otherwise. */
  button: string;
  confirmTitle: string;
  confirmDescription?: ReactNode;
  /** The section's button only (e.g. an admin may not deactivate their own account). */
  disabled?: boolean;
};

type ActivationSectionProps = {
  active: boolean;
  deactivate: Step;
  reactivate: Step;
  /** Every pending mutation of the dialog: locks the section's button. */
  busy: boolean;
  /** The toggle's own mutation: the confirmation's spinner. */
  pending: boolean;
  /** From `useConfirmAction()` in the dialog, so its mutation callbacks can close the confirmation. */
  confirm: ConfirmAction<"deactivate" | "reactivate">;
  onConfirm: (active: boolean) => void;
};

/**
 * The end of an edit dialog for what is never deleted, only deactivated (packages, lookups, admin accounts): what
 * deactivating does, or that it is off, with a confirmation before either. Place it inside the dialog, so focus and Esc
 * go to the confirmation on top of it.
 */
export function ActivationSection({
  active,
  deactivate,
  reactivate,
  busy,
  pending,
  confirm,
  onConfirm,
}: ActivationSectionProps) {
  return (
    <>
      {active ? (
        <section className="flex flex-col gap-2 rounded-lg border border-border p-3">
          <h3 className="text-sm font-medium text-fg">{deactivate.heading}</h3>
          <p className="text-sm text-fg-muted">{deactivate.text}</p>
          <Button
            variant="secondary"
            size="sm"
            className="self-start text-danger"
            disabled={busy || deactivate.disabled}
            onClick={() => confirm.ask("deactivate")}
          >
            {deactivate.button}
          </Button>
        </section>
      ) : (
        <section className="flex flex-col gap-2 rounded-lg border border-border bg-neutral-50 p-3">
          <h3 className="text-sm font-medium text-fg">{reactivate.heading}</h3>
          <p className="text-sm text-fg-muted">{reactivate.text}</p>
          <Button
            variant="secondary"
            size="sm"
            className="self-start"
            disabled={busy || reactivate.disabled}
            onClick={() => confirm.ask("reactivate")}
          >
            {reactivate.button}
          </Button>
        </section>
      )}

      <ConfirmDialog
        {...confirm.bind("deactivate")}
        tone="danger"
        title={deactivate.confirmTitle}
        description={deactivate.confirmDescription}
        confirmLabel={deactivate.button}
        loading={pending}
        onConfirm={() => onConfirm(false)}
      />
      <ConfirmDialog
        {...confirm.bind("reactivate")}
        title={reactivate.confirmTitle}
        description={reactivate.confirmDescription}
        confirmLabel={reactivate.button}
        loading={pending}
        onConfirm={() => onConfirm(true)}
      />
    </>
  );
}
