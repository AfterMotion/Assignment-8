import { z } from "zod";

export const createFoundItemSchema = z.object({
  categoryId: z
    .string({ error: "Category ID field is required." })
    .trim()
    .min(1, "Category ID field is required."),
  foundItemName: z
    .string({ error: "Found item name field is required." })
    .trim()
    .min(1, "Found item name field is required."),
  description: z
    .string({ error: "Description field is required." })
    .trim()
    .min(1, "Description field is required."),
  location: z
    .string({ error: "Location field is required." })
    .trim()
    .min(1, "Location field is required."),
});

export type CreateFoundItemInput = z.infer<typeof createFoundItemSchema>;
