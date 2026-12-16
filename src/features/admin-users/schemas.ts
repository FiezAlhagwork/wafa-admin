import { z } from "zod";
import type { AdminRole } from "@/lib/api/types";
import { emailField, nameField } from "@/lib/forms/fields";

const adminRoles = ["super_admin", "admin", "payments_reviewer", "support"] as const satisfies readonly AdminRole[];

export const adminUserSchema = z.object({
  name: nameField("أدخل الاسم", 100),
  email: emailField,
  role: z.enum(adminRoles, { error: "اختر الدور" }),
});

export type AdminUserFormValues = z.infer<typeof adminUserSchema>;
