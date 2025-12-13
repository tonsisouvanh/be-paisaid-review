import { Prisma } from "../generated/client/client.js";
import { prisma } from "../lib/prisma.js";
import { paginate } from "../lib/pagination.js";

/**
 * Filter for provinces
 */
export const buildProvinceFilter = (q?: string): Prisma.ProvinceWhereInput => {
  const where: Prisma.ProvinceWhereInput = { deletedAt: null };

  if (q) {
    where.OR = [{ provinceName: { contains: q } }, { provinceCode: { contains: q } }, { nameEng: { contains: q } }];
  }

  return where;
};

/**
 * Fetch Provinces with Pagination and Search
 */
export const fetchProvinces = async (page: number, limit: number, q?: string) => {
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

export const createProvince = async (data: Prisma.ProvinceCreateInput) => {
  return await prisma.province.create({ data });
};

export const updateProvince = async (id: number, data: Prisma.ProvinceUpdateInput) => {
  return await prisma.province.update({
    where: { id },
    data,
  });
};

export const deleteProvince = async (id: number) => {
  // Soft delete
  return await prisma.province.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
};

/**
 * Fetch Districts (Optional, usually loaded via Province)
 */
export const fetchDistricts = async (page: number, limit: number, q?: string, provinceId?: number) => {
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
