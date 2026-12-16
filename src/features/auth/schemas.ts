import { z } from "zod";
import { emailField } from "@/lib/forms/fields";

export const signInEmailSchema = z.object({
  email: emailField,
});

export type SignInEmailValues = z.infer<typeof signInEmailSchema>;
