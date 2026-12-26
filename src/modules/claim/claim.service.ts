import httpStatus from "http-status";
import { safeUserSelect } from "../../constants/prismaSelects";
import { AppError } from "../../errors/AppError";
import { prisma } from "../../lib/prisma";
import { CreateClaimInput, UpdateClaimStatusInput } from "./claim.validation";

/**
 * Creates a claim for a found item on behalf of the authenticated user.
 */
const createClaim = async (userId: string, payload: CreateClaimInput) => {
  const foundItem = await prisma.foundItem.findUnique({
    where: { id: payload.foundItemId },
    select: { id: true },
  });

  if (!foundItem) {
    throw new AppError(httpStatus.NOT_FOUND, "Found item not found.");
  }

  return prisma.claim.create({
    data: {
      userId,
      foundItemId: payload.foundItemId,
      distinguishingFeatures: payload.distinguishingFeatures,
      lostDate: payload.lostDate,
    },
  });
};

/**
 * Retrieves all claims along with their associated found item, reporter, and category.
 */
const getClaims = async () => {
  return prisma.claim.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      foundItem: {
        include: {
          user: { select: safeUserSelect },
          category: true,
        },
      },
    },
  });
};

/**
 * Updates the status of an existing claim.
 */
const updateClaimStatus = async (
  claimId: string,
  payload: UpdateClaimStatusInput
) => {
  const existingClaim = await prisma.claim.findUnique({
    where: { id: claimId },
    select: { id: true },
  });

  if (!existingClaim) {
    throw new AppError(httpStatus.NOT_FOUND, "Claim not found.");
  }

  return prisma.claim.update({
    where: { id: claimId },
    data: { status: payload.status },
  });
};

export const ClaimService = {
  createClaim,
  getClaims,
  updateClaimStatus,
};
