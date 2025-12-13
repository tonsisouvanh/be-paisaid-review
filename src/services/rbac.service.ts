import { Prisma } from "../generated/client/client.js";
import { prisma } from "../lib/prisma.js";
import { paginate } from "../lib/pagination.js";
import { PaginatedResponse } from "../types/app.type.js";
import { RoleQuery, PermissionQuery, CreateRolePayload, UpdateRolePayload, CreatePermissionPayload, UpdatePermissionPayload, AssignPermissionsPayload } from "../types/rbac.type.js";

// ==========================================
// ROLE SERVICE
// ==========================================

const buildRoleWhereClause = (query: RoleQuery): Prisma.RoleWhereInput => {
  const where: Prisma.RoleWhereInput = {};
  if (query.q) {
    const search = query.q.trim();
    where.OR = [{ name: { contains: search } }, { description: { contains: search } }];
  }
  return where;
};

export const fetchAllRoles = async (query: RoleQuery): Promise<PaginatedResponse<any>> => {
  const sortBy = query.sortBy || "createdAt";
  const sortDir = query.sortDir === "asc" ? "asc" : "desc";
  const orderBy = { [sortBy]: sortDir };
  const where = buildRoleWhereClause(query);

  return await paginate(prisma.role, { where, orderBy }, { page: query.page, limit: query.limit });
};

export const fetchRoleById = async (id: number) => {
  return await prisma.role.findUnique({
    where: { id },
    include: {
      permissions: {
        include: { permission: true },
      },
    },
  });
};

export const createRole = async (data: CreateRolePayload) => {
  return await prisma.role.create({ data });
};

export const updateRole = async (id: number, data: UpdateRolePayload) => {
  return await prisma.role.update({ where: { id }, data });
};

export const deleteRole = async (id: number) => {
  return await prisma.role.delete({ where: { id } });
};

// ==========================================
// PERMISSION SERVICE
// ==========================================

const buildPermissionWhereClause = (query: PermissionQuery): Prisma.PermissionWhereInput => {
  const where: Prisma.PermissionWhereInput = {};
  if (query.q) {
    const search = query.q.trim();
    where.OR = [{ slug: { contains: search } }, { description: { contains: search } }];
  }
  return where;
};

export const fetchAllPermissions = async (query: PermissionQuery): Promise<PaginatedResponse<any>> => {
  const sortBy = query.sortBy || "createdAt";
  const sortDir = query.sortDir === "asc" ? "asc" : "desc";
  const orderBy = { [sortBy]: sortDir };
  const where = buildPermissionWhereClause(query);

  return await paginate(prisma.permission, { where, orderBy }, { page: query.page, limit: query.limit });
};

export const fetchPermissionById = async (id: number) => {
  return await prisma.permission.findUnique({ where: { id } });
};

export const createPermission = async (data: CreatePermissionPayload) => {
  return await prisma.permission.create({ data });
};

export const updatePermission = async (id: number, data: UpdatePermissionPayload) => {
  return await prisma.permission.update({ where: { id }, data });
};

export const deletePermission = async (id: number) => {
  return await prisma.permission.delete({ where: { id } });
};

// ==========================================
// ROLE-PERMISSION ASSIGNMENT SERVICE
// ==========================================

/**
 * Assign permissions to a role.
 * Uses deleteMany + createMany for a "replace all" strategy.
 */
export const assignPermissionsToRole = async (roleId: number, payload: AssignPermissionsPayload) => {
  const { permissionIds } = payload;

  // Transaction: Clear existing, then add new
  await prisma.$transaction([
    prisma.rolePermission.deleteMany({ where: { roleId } }),
    prisma.rolePermission.createMany({
      data: permissionIds.map((permissionId) => ({ roleId, permissionId })),
      skipDuplicates: true,
    }),
  ]);

  // Return updated role with permissions
  return await fetchRoleById(roleId);
};

/**
 * Get all permissions assigned to a role.
 */
export const getPermissionsForRole = async (roleId: number) => {
  const role = await prisma.role.findUnique({
    where: { id: roleId },
    include: {
      permissions: {
        include: { permission: true },
      },
    },
  });
  return role?.permissions.map((rp) => rp.permission) || [];
};
