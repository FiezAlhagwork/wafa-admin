import { z } from "zod";
import { nameField, phoneField } from "@/lib/forms/fields";

// The server's rules (openapi.yaml), checked before sending. The server checks again; its 422 lands next to the field.

export const waitlistEntrySchema = z.object({
  business_name: nameField("أدخل اسم المحل", 80),
  owner_name: nameField("أدخل اسم صاحب المحل", 80),
  phone: phoneField,
  /** The Selects work with strings; they become numbers again when sent. Empty until one is chosen. */
  business_type_id: z.string().min(1, "اختر نوع النشاط"),
  governorate_id: z.string().min(1, "اختر المحافظة"),
});
export type WaitlistEntryInput = z.input<typeof waitlistEntrySchema>;
export type WaitlistEntryValues = z.output<typeof waitlistEntrySchema>;
