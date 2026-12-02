import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your password."),
});

export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(1, "Enter your name.").max(100, "Use 100 characters or fewer."),
  password: z.string().min(6, "Use at least 6 characters."),
});

export const loginFormSchema = loginSchema.extend({ name: z.string() });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
