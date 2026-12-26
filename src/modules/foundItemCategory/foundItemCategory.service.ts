import httpStatus from "http-status";
import { AppError } from "../../errors/AppError";
import { prisma } from "../../lib/prisma";
import { CreateFoundItemCategoryInput } from "./foundItemCategory.validation";

/**
 * Creates a new found item category if one with the same name does not already exist.
 */
const createCategory = async (payload: CreateFoundItemCategoryInput) => {
  const existingCategory = await prisma.foundItemCategory.findFirst({
    where: {
      name: {
        equals: payload.name,
        mode: "insensitive",
      },
    },
    select: { id: true },
  });

  if (existingCategory) {
    throw new AppError(
      httpStatus.CONFLICT,
      "Found item category with this name already exists."
    );
  }

  return prisma.foundItemCategory.create({
    data: {
      name: payload.name,
    },
  });
};

export const FoundItemCategoryService = {
  createCategory,
};
