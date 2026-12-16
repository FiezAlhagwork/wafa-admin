import { z } from "zod";
import { reasonField } from "@/components/ui";
import { phoneField } from "@/lib/forms/fields";
import { todayKey } from "@/lib/format";

export const phoneSearchSchema = z.object({ phone: phoneField });
export type PhoneSearchInput = z.input<typeof phoneSearchSchema>;
export type PhoneSearchValues = z.output<typeof phoneSearchSchema>;

export const birthdateSchema = z.object({
  birthdate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "اختر تاريخ الميلاد")
    // Compared as "YYYY-MM-DD" strings with today in Damascus: the date field gives that form
    .refine((value) => value <= todayKey(), "التاريخ في المستقبل"),
  reason: reasonField,
});
export type BirthdateFormValues = z.infer<typeof birthdateSchema>;
