import { Prisma } from "../generated/client/client.js";
import { prisma } from "../lib/prisma.js";
import { PaginatedResponse } from "../types/app.type.js";
import { UserQuery } from "../types/user.type.js";
import { paginate } from "../lib/pagination.js";
import bcrypt from "bcrypt"; // Import needed for these functions

/**
 * Build dynamic where clause from query params
 */
const buildWhereClause = (query: UserQuery): Prisma.UserWhereInput => {
  const where: Prisma.UserWhereInput = { deletedAt: null };

  // Search (q)
  if (query.q) {
    const search = query.q.trim();
    where.OR = [
      { username: { contains: search } }, // Case insensitive usually depends on DB collation
      { fullName: { contains: search } },
      { rank: { contains: search } },
    ];
  }

  // Filter: Status
  if (query.isActive !== undefined) {
    where.isActive = query.isActive === "true";
  }

  // Filter: Role
  if (query.roleId) {
    const rId = parseInt(query.roleId);
    if (!isNaN(rId)) {
      where.roleId = rId;
    }
  }

  return where;
};

/**
 * Fetch Users with Pagination, Sorting, Filtering
 */
export const fetchAllUsers = async (query: UserQuery): Promise<PaginatedResponse<any>> => {
  // Sorting
  const sortBy = query.sortBy || "createdAt";
  const sortDir = query.sortDir === "asc" ? "asc" : "desc";
  const orderBy = { [sortBy]: sortDir };

  // Where Clause
  const where = buildWhereClause(query);

  const result = await paginate(
    prisma.user,
    {
      where,
      orderBy,
      include: {
        role: { select: { id: true, name: true } },
        district: { select: { id: true, districtName: true } },
      },
    },
    { page: query.page, limit: query.limit }
  );

  // Sanitize users (remove passwordHash)
  const safeUsers = result.data.map((u: any) => {
    const { passwordHash, ...rest } = u;
    return rest;
  });

  return {
    ...result,
    data: safeUsers,
  };
};

// --- Restored Functions ---

export const fetchUserById = async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id, deletedAt: null },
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
      roleId: parseInt(data.roleId),
      districtId: data.districtId ? parseInt(data.districtId) : null,
      isActive: data.isActive ?? true,
      avatar: data.avatar,
    },
  });
};

export const updateExistingUser = async (id: string, data: any) => {
  const updatedData: any = { ...data };

  if (updatedData.password) {
    updatedData.passwordHash = await bcrypt.hash(updatedData.password, 10);
    delete updatedData.password;
  }

  if (updatedData.roleId) updatedData.roleId = parseInt(updatedData.roleId);
  if (updatedData.districtId) updatedData.districtId = parseInt(updatedData.districtId);

  return await prisma.user.update({
    where: { id },
    data: updatedData,
  });
};

export const softRemoveUser = async (id: string) => {
  return await prisma.user.update({
    where: { id },
    data: { deletedAt: new Date(), isActive: false },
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

// Update avatar
export const updateAvatarService = async (id: string, avatar: string) => {
  return await prisma.user.update({
    where: { id },
    data: { avatar },
  });
};
