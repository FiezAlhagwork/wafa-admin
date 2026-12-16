import { z } from "zod";

// The form fields several forms share, with the server's rules (openapi.yaml). The server checks again; its 422 lands
// next to the field.

/** A name of 2 characters or more. `empty` is the text when nothing is typed ("أدخل اسم المحل"). */
export const nameField = (empty: string, max: number) =>
  z.string().trim().min(2, `${empty} (حرفان على الأقل)`).max(max, `الاسم أطول من ${max} حرفاً`);

export const emailField = z.email({
  error: (issue) => (issue.input ? "صيغة البريد غير صحيحة" : "أدخل البريد الإلكتروني"),
});

/**
 * A whole number in a range, typed as text (the inputs keep what was typed; it becomes a number when sent).
 * `empty` is the text when nothing is typed.
 */
export const wholeNumberField = (min: number, max: number, empty = "أدخل قيمة") =>
  z
    .string()
    .trim()
    .min(1, empty)
    .regex(/^\d+$/, "أدخل رقماً صحيحاً")
    .refine((value) => Number(value) >= min && Number(value) <= max, `من ${min} إلى ${max}`);

/** The order in a list, 0 to `max`. Optional unless `required`: left empty, the server puts it last. */
export const sortOrderField = (max: number, { required = false } = {}) =>
  z
    .string()
    .trim()
    .refine(
      (value) => (value === "" && !required) || (/^\d+$/.test(value) && Number(value) <= max),
      `رقم من 0 إلى ${max}`,
    );

// Arabic-Indic digits are typed by some keyboards; the server wants Latin ones
const toLatinDigits = (value: string) => value.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));

/** The two forms the server accepts: `09XXXXXXXX` and `+9639XXXXXXXX`. */
const SYRIAN_MOBILE = /^(?:09\d{8}|\+9639\d{8})$/;

/** A full Syrian mobile number. */
export const phoneField = z
  .string()
  // Spaces and dashes are how people copy numbers; they are removed before checking and sending
  .transform((value) => toLatinDigits(value).replace(/[\s-]/g, ""))
  .pipe(
    z
      .string()
      .min(1, "أدخل رقم الهاتف")
      .regex(SYRIAN_MOBILE, "أدخل الرقم كاملاً: 09XXXXXXXX أو +9639XXXXXXXX"),
  );
