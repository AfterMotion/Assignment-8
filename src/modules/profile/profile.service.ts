import httpStatus from "http-status";
import { safeUserSelect } from "../../constants/prismaSelects";
import { AppError } from "../../errors/AppError";
import { prisma } from "../../lib/prisma";
import { UpdateProfileInput } from "./profile.validation";

/**
 * Fetches the profile belonging to the authenticated user.
 */
const getMyProfile = async (userId: string) => {
  const profile = await prisma.userProfile.findUnique({
    where: { userId },
    include: {
      user: { select: safeUserSelect },
    },
  });

  if (!profile) {
    throw new AppError(httpStatus.NOT_FOUND, "User profile not found.");
  }

  return profile;
};

/**
 * Updates bio and/or age for the authenticated user's profile.
 */
const updateMyProfile = async (
  userId: string,
  payload: UpdateProfileInput
) => {
  const existingProfile = await prisma.userProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!existingProfile) {
    throw new AppError(httpStatus.NOT_FOUND, "User profile not found.");
  }

  return prisma.userProfile.update({
    where: { userId },
    data: {
      ...(payload.bio !== undefined ? { bio: payload.bio } : {}),
      ...(payload.age !== undefined ? { age: payload.age } : {}),
    },
    include: {
      user: { select: safeUserSelect },
    },
  });
};

export const ProfileService = {
  getMyProfile,
  updateMyProfile,
};
