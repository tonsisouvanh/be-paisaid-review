import express, { Router } from "express";
import {
  getRoles,
  getRole,
  createNewRole,
  editRole,
  removeRole,
  getPermissions,
  getPermission,
  createNewPermission,
  editPermission,
  removePermission,
  assignPermissions,
  getRolePermissions,
} from "../controllers/rbac.controller.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { authorizePermissions } from "../middleware/authorizeMiddleware.js";

const router: Router = express.Router();

// All RBAC routes require authentication and specific permissions
router.use(requireAuth, authorizePermissions());

// ==========================================
// ROLE ROUTES
// ==========================================
router.get("/roles", authorizePermissions("view:roles"), getRoles);
router.get("/roles/:id", authorizePermissions("view:roles"), getRole);
router.post("/roles", authorizePermissions("create:roles"), createNewRole);
router.put("/roles/:id", authorizePermissions("update:roles"), editRole);
router.delete("/roles/:id", authorizePermissions("delete:roles"), removeRole);

// ==========================================
// PERMISSION ROUTES
// ==========================================
router.get("/permissions", authorizePermissions("view:permissions"), getPermissions);
router.get("/permissions/:id", authorizePermissions("view:permissions"), getPermission);
router.post("/permissions", authorizePermissions("create:permissions"), createNewPermission);
router.put("/permissions/:id", authorizePermissions("update:permissions"), editPermission);
router.delete("/permissions/:id", authorizePermissions("delete:permissions"), removePermission);

// ==========================================
// ROLE-PERMISSION ASSIGNMENT ROUTES
// ==========================================
router.get("/roles/:roleId/permissions", authorizePermissions("view:roles"), getRolePermissions);
router.post("/roles/:roleId/permissions", authorizePermissions("update:roles"), assignPermissions);

export default router;
