import { z } from "zod";
import { reasonField as reason } from "@/components/ui";
import { nameField } from "@/lib/forms/fields";

// The server's rules (openapi.yaml), checked before sending. The server checks again; its 422 lands next to the field.

export const identitySchema = z.object({
  business_name: nameField("أدخل اسم النشاط", 80),
  /** The Select works with strings; it becomes a number again when sent. */
  business_type_id: z.string(),
  reason,
});
export type IdentityFormValues = z.infer<typeof identitySchema>;

export const TRIAL_DAYS_MAX = 90;

export const extendTrialSchema = z.object({
  days: z
    .string()
    .trim()
    .regex(/^\d+$/, "أدخل عدد الأيام بالأرقام")
    .transform(Number)
    .pipe(z.number().min(1, "يوم واحد على الأقل").max(TRIAL_DAYS_MAX, `${TRIAL_DAYS_MAX} يوماً كحد أقصى`)),
  reason,
});
export type ExtendTrialFormInput = z.input<typeof extendTrialSchema>;
export type ExtendTrialFormValues = z.output<typeof extendTrialSchema>;
