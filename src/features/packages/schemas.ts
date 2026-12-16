import { z } from "zod";
import type { PackageDuration } from "@/lib/api/types";
import { nameField, sortOrderField, wholeNumberField } from "@/lib/forms/fields";

/** The form field of each duration's price. */
export const priceField = (months: PackageDuration) => `price_${months}` as const;

// Dollars with up to two decimals, at least 0.01; empty means "not sold for this duration"
const price = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d{1,6}(\.\d{1,2})?$/.test(value), "أدخل مبلغاً مثل 18 أو 18.50")
  .refine((value) => value === "" || /[1-9]/.test(value), "السعر أكبر من صفر");

export const packageSchema = z
  .object({
    name: nameField("أدخل اسم الباقة", 100),
    // Typed as text; body.ts turns them into numbers
    cards_limit: wholeNumberField(1, 20, "أدخل عدد البطاقات"),
    weekly_campaigns_limit: wholeNumberField(0, 20, "أدخل عدد الحملات"),
    sort_order: sortOrderField(1000),
    price_1: price,
    price_3: price,
    price_12: price,
  })
  .refine((values) => values.price_1 !== "" || values.price_3 !== "" || values.price_12 !== "", {
    message: "أدخل سعراً لمدة واحدة على الأقل",
    // Not one field: shown above the three prices (errors.root)
    path: ["root"],
  });

export type PackageFormValues = z.infer<typeof packageSchema>;
