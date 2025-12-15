import { Prisma } from "../generated/client/client.js";
import { prisma } from "../lib/prisma.js";
import { paginate } from "../lib/pagination.js";

/**
 * Filter for provinces
 */
// ... imports

/**
 * Filter for provinces
 */
export const buildProvinceFilter = (q?: string): Prisma.ProvinceWhereInput => {
  // ... keep as is or rename? The user's prompt was "mark THIS as service function name".
  // Usually helpers don't need "Service". I will focus on the main potential conflict operations.
  const where: Prisma.ProvinceWhereInput = { deletedAt: null };

  if (q) {
    where.OR = [{ provinceName: { contains: q } }, { provinceCode: { contains: q } }, { nameEng: { contains: q } }];
  }

  return where;
};

/**
 * Fetch Provinces with Pagination and Search
 */
export const fetchProvincesService = async (page: number, limit: number, q?: string) => {
  const where = buildProvinceFilter(q);

  return await paginate<Prisma.ProvinceGetPayload<{ include: { districts: true } }>>(
    prisma.province,
    {
      where,
      include: {
        districts: {
          where: { deletedAt: null },
          select: {
            id: true,
            districtName: true,
            districtCode: true,
          },
        },
      },
      orderBy: { provinceName: "asc" },
    },
    { page, limit }
  );
};

export const createProvinceService = async (data: Prisma.ProvinceCreateInput) => {
  return await prisma.province.create({ data });
};

export const updateProvinceService = async (id: number, data: Prisma.ProvinceUpdateInput) => {
  return await prisma.province.update({
    where: { id },
    data,
  });
};

export const deleteProvinceService = async (id: number) => {
  // Soft delete
  return await prisma.province.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
};

/**
 * Fetch Districts (Optional, usually loaded via Province)
 */
export const fetchDistrictsService = async (page: number, limit: number, q?: string, provinceId?: number) => {
  const where: Prisma.DistrictWhereInput = { deletedAt: null };

  if (q) {
    where.OR = [{ districtName: { contains: q } }, { districtCode: { contains: q } }];
  }

  if (provinceId) {
    where.provinceId = provinceId;
  }

  return await paginate(
    prisma.district,
    {
      where,
      include: { province: true },
    },
    { page, limit }
  );
};

export const fetchProvinceByIdService = async (id: number) => {
  return await prisma.province.findUnique({
    where: { id, deletedAt: null },
    include: { districts: true },
  });
};

export const fetchDistrictByIdService = async (id: number) => {
  return await prisma.district.findUnique({
    where: { id, deletedAt: null },
    include: { province: true },
  });
};

export const createDistrictService = async (data: Prisma.DistrictCreateInput) => {
  // Ensure province exists if strictly required logic needed, typically FK constraint handles it
  return await prisma.district.create({ data });
};

export const updateDistrictService = async (id: number, data: Prisma.DistrictUpdateInput) => {
  return await prisma.district.update({
    where: { id },
    data,
  });
};

export const deleteDistrictService = async (id: number) => {
  return await prisma.district.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
};
