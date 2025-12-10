import { Prisma } from "../generated/client/client";
import { prisma } from "../lib/prisma";
import { paginateQuery } from "../utils";

interface QueryParams {
  page?: string;
  limit?: string;
  q?: string;
}

export const buildProvinceFilter = (query: QueryParams): Prisma.ProvinceWhereInput => {
  const where: Prisma.ProvinceWhereInput = { deletedAt: null };

  if (query.q) {
    where.OR = [{ provinceName: { contains: query.q } }];
  }

  return where;
};

export const fetchProvinces = async (query: QueryParams) => {
  const page = parseInt(query.page || "1", 10);
  const limit = parseInt(query.limit || "10", 10);
  const where = buildProvinceFilter(query);

  const totalElements = await prisma.province.count({ where });
  const { skip, adjustedPage, totalPages } = paginateQuery(page, limit, totalElements);

  const provinces = await prisma.province.findMany({
    where,
    skip,
    take: limit,
    include: {
      districts: {
        select: {
          id: true,
          districtName: true,
          districtCode: true,
        },
      },
    },
  });

  return {
    meta: {
      totalElements,
      currentPage: adjustedPage,
      totalPages,
      limit,
      q: query.q || "",
    },
    data: provinces,
  };
};

export const deleteProvinceService = async (id: number) => {
  const result = prisma.province.delete({
    where: { id },
  });
  return result;
};
