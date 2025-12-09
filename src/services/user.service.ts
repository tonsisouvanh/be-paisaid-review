import { Prisma } from "../generated/client/client";
import { prisma } from "../lib/prisma";
import { paginateQuery } from "../utils";
import bcrypt from "bcrypt";

interface QueryParams {
  page?: string;
  limit?: string;
  q?: string;
  roleId?: string;
  departmentId?: string; // Kept for interface compatibility but might be unused if Department is gone
  districtId?: string;
}

export const buildFilter = (query: QueryParams): Prisma.UserWhereInput => {
  const where: Prisma.UserWhereInput = { deletedAt: null };

  if (query.q) {
    where.OR = [{ fullName: { contains: query.q } }, { username: { contains: query.q } }, { rank: { contains: query.q } }];
  }

  if (query.roleId) {
    const roleId = parseInt(query.roleId, 10);
    if (!isNaN(roleId)) {
      where.roleId = roleId;
    }
  }

  if (query.districtId) {
    const districtId = parseInt(query.districtId, 10);
    if (!isNaN(districtId)) {
      where.districtId = districtId;
    }
  }

  return where;
};

export const fetchAllUsers = async (query: QueryParams) => {
  const page = parseInt(query.page || "1", 10);
  const limit = parseInt(query.limit || "10", 10);
  const where = buildFilter(query);

  const totalElements = await prisma.user.count({ where });
  const { skip, adjustedPage, totalPages } = paginateQuery(page, limit, totalElements);

  const result = await prisma.user.findMany({
    where,
    skip,
    take: limit,
    include: {
      role: true,
      district: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // Remove passwordHash from result
  const safeResult = result.map((user) => {
    const { passwordHash, ...rest } = user;
    return rest;
  });

  return { data: safeResult, currentPage: adjustedPage, totalPages, totalElements, limit };
};

export const fetchUserById = async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      role: true,
      district: true,
    },
  });

  if (!user) return null;
  const { passwordHash, ...rest } = user;
  return rest;
};

export const createNewUser = async (data: any) => {
  // Check if username exists
  const existingUser = await prisma.user.findUnique({ where: { username: data.username } });
  if (existingUser) {
    throw new Error("Username already taken");
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  return await prisma.user.create({
    data: {
      username: data.username,
      passwordHash: hashedPassword,
      fullName: data.fullName,
      rank: data.rank,
      roleId: data.roleId,
      districtId: data.districtId,
      isActive: data.isActive ?? true,
    },
  });
};

export const updateExistingUser = async (id: string, data: any) => {
  const updatedData: any = { ...data };

  if (updatedData.password) {
    updatedData.passwordHash = await bcrypt.hash(updatedData.password, 10);
    delete updatedData.password;
  }

  return await prisma.user.update({
    where: { id },
    data: updatedData,
  });
};

export const softRemoveUser = async (id: string) => {
  return await prisma.user.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
};

export const changePasswordService = async (id: string, oldPass: string, newPass: string) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new Error("User not found");

  const match = await bcrypt.compare(oldPass, user.passwordHash);
  if (!match) throw new Error("Incorrect old password");

  const hashedPassword = await bcrypt.hash(newPass, 10);
  return await prisma.user.update({
    where: { id },
    data: { passwordHash: hashedPassword },
  });
};

export const resetPasswordService = async (id: string, newPass: string) => {
  const hashedPassword = await bcrypt.hash(newPass, 10);
  return await prisma.user.update({
    where: { id },
    data: { passwordHash: hashedPassword },
  });
};
