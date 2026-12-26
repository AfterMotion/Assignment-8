import { Prisma } from "@prisma/client";
import httpStatus from "http-status";
import { safeUserSelect } from "../../constants/prismaSelects";
import { AppError } from "../../errors/AppError";
import { prisma } from "../../lib/prisma";
import { parsePagination } from "../../utils/pagination";
import { CreateFoundItemInput } from "./foundItem.validation";

const buildSortOrder = (
  sortBy: string | undefined,
  sortOrder: "asc" | "desc"
): Prisma.FoundItemOrderByWithRelationInput => {
  const sortMapping: Record<string, Prisma.FoundItemOrderByWithRelationInput> = {
    foundItemName: { foundItemName: sortOrder },
    category: { category: { name: sortOrder } },
    foundDate: { createdAt: sortOrder },
  };

  if (sortBy && sortBy in sortMapping) {
    return sortMapping[sortBy];
  }

  return { createdAt: sortOrder };
};

/**
 * Reports a newly found item linked to the authenticated reporter and category.
 */
const createFoundItem = async (
  userId: string,
  payload: CreateFoundItemInput
) => {
  const category = await prisma.foundItemCategory.findUnique({
    where: { id: payload.categoryId },
    select: { id: true },
  });

  if (!category) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      "Found item category not found."
    );
  }

  return prisma.foundItem.create({
    data: {
      userId,
      categoryId: payload.categoryId,
      foundItemName: payload.foundItemName,
      description: payload.description,
      location: payload.location,
    },
    include: {
      user: { select: safeUserSelect },
      category: true,
    },
  });
};

/**
 * Retrieves paginated, filtered, and sorted found items.
 */
const getFoundItems = async (query: Record<string, unknown>) => {
  const { page, limit, skip, sortBy, sortOrder } = parsePagination(query);

  const andConditions: Prisma.FoundItemWhereInput[] = [];

  if (typeof query.searchTerm === "string" && query.searchTerm.trim() !== "") {
    const term = query.searchTerm.trim();
    andConditions.push({
      OR: [
        { foundItemName: { contains: term, mode: "insensitive" } },
        { location: { contains: term, mode: "insensitive" } },
        { description: { contains: term, mode: "insensitive" } },
      ],
    });
  }

  if (
    typeof query.foundItemName === "string" &&
    query.foundItemName.trim() !== ""
  ) {
    andConditions.push({
      foundItemName: {
        equals: query.foundItemName.trim(),
        mode: "insensitive",
      },
    });
  }

  const where: Prisma.FoundItemWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const orderBy = buildSortOrder(sortBy, sortOrder);

  const [items, total] = await prisma.$transaction([
    prisma.foundItem.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      select: {
        id: true,
        foundItemName: true,
        description: true,
        location: true,
        createdAt: true,
        updatedAt: true,
        user: { select: safeUserSelect },
        category: true,
      },
    }),
    prisma.foundItem.count({ where }),
  ]);

  return {
    meta: {
      total,
      page,
      limit,
    },
    data: items,
  };
};

export const FoundItemService = {
  createFoundItem,
  getFoundItems,
};
