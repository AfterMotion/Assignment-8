import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string({ error: "Name field is required." })
    .trim()
    .min(1, "Name field is required."),
  email: z
    .string({ error: "Email field is required." })
    .trim()
    .email("Email must be a valid email address."),
  password: z
    .string({ error: "Password field is required." })
    .min(6, "Password must be at least 6 characters long."),
  profile: z.object(
    {
      bio: z
        .string({ error: "Bio field is required." })
        .trim()
        .min(1, "Bio field is required."),
      age: z
        .number({ error: "Age must be a number." })
        .int("Age must be an integer.")
        .positive("Age must be a positive number."),
    },
    { error: "Profile details are required." }
  ),
});

export const loginSchema = z.object({
  email: z
    .string({ error: "Email field is required." })
    .trim()
    .email("Email must be a valid email address."),
  password: z
    .string({ error: "Password field is required." })
    .min(1, "Password field is required."),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
