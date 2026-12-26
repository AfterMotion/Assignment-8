/**
 * Shared Prisma select projection for user records that omits sensitive fields like password.
 */
export const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} as const;
