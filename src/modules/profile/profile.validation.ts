import { z } from "zod";

export const updateProfileSchema = z
  .object({
    bio: z
      .string({ error: "Bio must be a string." })
      .trim()
      .min(1, "Bio cannot be empty.")
      .optional(),
    age: z
      .number({ error: "Age must be a number." })
      .int("Age must be an integer.")
      .positive("Age must be a positive number.")
      .optional(),
  })
  .refine((data) => data.bio !== undefined || data.age !== undefined, {
    message: "At least one field (bio or age) must be provided.",
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
