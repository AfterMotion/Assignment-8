import { z } from "zod";

export const createFoundItemCategorySchema = z.object({
  name: z
    .string({ error: "Category name field is required." })
    .trim()
    .min(1, "Category name field is required."),
});

export type CreateFoundItemCategoryInput = z.infer<
  typeof createFoundItemCategorySchema
>;
