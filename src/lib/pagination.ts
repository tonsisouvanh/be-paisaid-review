import { PaginatedResponse } from "../types/app.type.js";

export interface PaginationOptions {
  page?: number | string;
  limit?: number | string;
}

/**
 * Generic pagination helper for Prisma models
 */
export const paginate = async <T>(
  model: { count: (args: any) => Promise<number>; findMany: (args: any) => Promise<any> },
  args: any, // Prisma findMany args (where, include, orderBy, select, etc.)
  pagination: PaginationOptions
): Promise<PaginatedResponse<T>> => {
  const page = Math.max(1, Number(pagination.page || 1));
  const limit = Math.max(1, Number(pagination.limit || 10));
  const skip = (page - 1) * limit;

  // Clear "take" and "skip" from args if they accidentally exist, strict control here
  const { take, skip: _skip, ...prismaArgs } = args;

  const [total, data] = await Promise.all([
    model.count({ where: prismaArgs.where }),
    model.findMany({
      ...prismaArgs,
      skip,
      take: limit,
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
};
