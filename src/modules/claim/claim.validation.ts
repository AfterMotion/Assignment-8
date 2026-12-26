import { z } from "zod";

export const createClaimSchema = z.object({
  foundItemId: z
    .string({ error: "Found item ID field is required." })
    .trim()
    .min(1, "Found item ID field is required."),
  distinguishingFeatures: z
    .string({ error: "Distinguishing features field is required." })
    .trim()
    .min(1, "Distinguishing features field is required."),
  lostDate: z.coerce.date({ error: "Valid lost date is required." }),
});

export const updateClaimStatusSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"], {
    error: "Status must be one of PENDING, APPROVED, or REJECTED.",
  }),
});

export type CreateClaimInput = z.infer<typeof createClaimSchema>;
export type UpdateClaimStatusInput = z.infer<typeof updateClaimStatusSchema>;
