import { NextFunction, Request, Response } from "express";
import {
  fetchAllRoles,
  fetchRoleById,
  createRole,
  updateRole,
  deleteRole,
  fetchAllPermissions,
  fetchPermissionById,
  createPermission,
  updatePermission,
  deletePermission,
  assignPermissionsToRole,
  getPermissionsForRole,
} from "../services/rbac.service.js";
import { RoleQuery, PermissionQuery } from "../types/rbac.type.js";

// ==========================================
// ROLE CONTROLLERS
// ==========================================

export const getRoles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query: RoleQuery = req.query;
    const result = await fetchAllRoles(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id, 10);
    const role = await fetchRoleById(id);
    if (!role) {
      return res.status(404).json({ message: "Role not found" });
    }
    res.json(role);
  } catch (error) {
    next(error);
  }
};

export const createNewRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const role = await createRole(req.body);
    res.status(201).json(role);
  } catch (error) {
    next(error);
  }
};

export const editRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id, 10);
    const role = await updateRole(id, req.body);
    res.json(role);
  } catch (error) {
    next(error);
  }
};

export const removeRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id, 10);
    await deleteRole(id);
    res.json({ message: "Role deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// PERMISSION CONTROLLERS
// ==========================================

export const getPermissions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query: PermissionQuery = req.query;
    const result = await fetchAllPermissions(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getPermission = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id, 10);
    const permission = await fetchPermissionById(id);
    if (!permission) {
      return res.status(404).json({ message: "Permission not found" });
    }
    res.json(permission);
  } catch (error) {
    next(error);
  }
};

export const createNewPermission = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const permission = await createPermission(req.body);
    res.status(201).json(permission);
  } catch (error) {
    next(error);
  }
};

export const editPermission = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id, 10);
    const permission = await updatePermission(id, req.body);
    res.json(permission);
  } catch (error) {
    next(error);
  }
};

export const removePermission = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id, 10);
    await deletePermission(id);
    res.json({ message: "Permission deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// ROLE-PERMISSION ASSIGNMENT CONTROLLERS
// ==========================================

export const assignPermissions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const roleId = parseInt(req.params.roleId, 10);
    const result = await assignPermissionsToRole(roleId, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getRolePermissions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const roleId = parseInt(req.params.roleId, 10);
    const permissions = await getPermissionsForRole(roleId);
    res.json(permissions);
  } catch (error) {
    next(error);
  }
};
