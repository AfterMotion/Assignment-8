export interface ParsedPagination {
  page: number;
  limit: number;
  skip: number;
  sortBy?: string;
  sortOrder: "asc" | "desc";
}

/**
 * Extracts positive pagination numbers and sorting direction from query parameters.
 */
export const parsePagination = (query: Record<string, unknown>): ParsedPagination => {
  const rawPage = Number(query.page);
  const rawLimit = Number(query.limit);

  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit =
    Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 10;
  const skip = (page - 1) * limit;

  const sortBy = typeof query.sortBy === "string" ? query.sortBy.trim() : undefined;
  const sortOrder = query.sortOrder === "asc" ? "asc" : "desc";

  return { page, limit, skip, sortBy, sortOrder };
};
