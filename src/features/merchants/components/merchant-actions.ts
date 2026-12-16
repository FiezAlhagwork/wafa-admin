import { useState } from "react";
import type { FieldValues, UseFormSetError } from "react-hook-form";
import { toast } from "@/components/ui";
import { handleActionError } from "@/lib/api/action-errors";
import type { AdminMerchantDetail } from "@/lib/api/types";

/** What every merchant action dialog gets. Each is mounted only while open. */
export type DialogProps = { merchant: AdminMerchantDetail; onClose: () => void };

/** Someone else changed the merchant first: the dialog closes and the page is refetched. */
const conflicts = ["MERCHANT_STATUS_CONFLICT", "TRIAL_NOT_EXTENDABLE"] as const;

type ActionCallbacksOptions<T extends FieldValues> = {
  /** The toast once it is done. */
  success: string;
  description?: string;
  setError: UseFormSetError<T>;
  onClose: () => void;
};

/**
 * The mutation callbacks every merchant action shares: done → a toast and the dialog closes; a field error → next to
 * its field; the merchant gone or changed by someone else → the dialog closes (the page refetches).
 */
export function actionCallbacks<T extends FieldValues>({
  success,
  description,
  setError,
  onClose,
}: ActionCallbacksOptions<T>) {
  return {
    onSuccess: () => {
      toast.success(success, description ? { description } : undefined);
      onClose();
    },
    onError: (error: unknown) => handleActionError(error, { setError, onClose, conflicts: [...conflicts] }),
  };
}

/** The time the dialog opened (it is mounted on open): read once, so a re-render never changes what it says. */
export const useOpenedAt = () => useState(() => Date.now())[0];
