import type { FieldValues, UseFormSetError } from "react-hook-form";
import { toast } from "@/components/ui";
import { applyFieldErrors, getErrorMessage, isErrorCode } from "./errors";
import type { ErrorCode } from "./types";

/**
 * A failed action as a toast. 403 and 429 are skipped: the query client already shows them once for every mutation,
 * so showing them here too would stack two toasts with the same text.
 */
export function toastActionError(error: unknown) {
  if (!isErrorCode(error, "FORBIDDEN", "RATE_LIMITED")) toast.error(getErrorMessage(error));
}

/**
 * The failure of a form that stays open: a 422 goes next to its field, anything else is a toast. Returns whether the
 * fields got it, for a form that adds its own text on top (for example a number already on the list).
 */
export function handleFormError<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>): boolean {
  if (applyFieldErrors(error, setError)) return true;
  toastActionError(error);
  return false;
}

/**
 * The failure of an action dialog (a form with a reason). A 422 goes next to its field and the dialog stays open.
 * 403 and 429 are shown once by the query client. Anything else is a toast. The dialog also closes when there is
 * nothing left to do in it: the item is gone, the role can't, or one of `conflicts` (someone else changed the item
 * first; the hook refetches it).
 */
export function handleActionError<T extends FieldValues>(
  error: unknown,
  { setError, onClose, conflicts = [] }: { setError: UseFormSetError<T>; onClose: () => void; conflicts?: ErrorCode[] },
) {
  if (handleFormError(error, setError)) return;
  closeIfGone(error, onClose, conflicts);
}

/** Closes a dialog with nothing left to do in it: the item is gone, the role can't, or one of `conflicts`. */
export function closeIfGone(error: unknown, onClose: () => void, conflicts: ErrorCode[] = []) {
  if (isErrorCode(error, "NOT_FOUND", "FORBIDDEN", ...conflicts)) onClose();
}
