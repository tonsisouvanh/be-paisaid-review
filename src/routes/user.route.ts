import express, { Router } from "express";
import { changeUserPassword, createUser, softDeleteUser, editUser, getUser, getUsers, resetUserPassword, updateUserProfile } from "../controllers/user.controller.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { authorizePermissions } from "../middleware/authorizeMiddleware.js";
import { validateData } from "../middleware/validationMiddleware.js";
import { UserSchema } from "../schemas/user.schema.js";
import { uploadUserAvatar } from "../controllers/user.controller.js";

const router: Router = express.Router();

// ==========================================
// 1. SELF MANAGEMENT (Authenticated Users)
// ==========================================
router.post("/change-password", requireAuth, changeUserPassword);
router.put("/me", requireAuth, updateUserProfile);

router.put("/me/avatar", requireAuth, uploadUserAvatar);

// ==========================================
// 2. ADMIN MANAGEMENT (RBAC Restricted)
// ==========================================
// Apply base role check for all admin routes
router.use(requireAuth, authorizePermissions());

router.get("/", authorizePermissions("view:users"), getUsers);
router.post("/create", validateData(UserSchema), authorizePermissions("create:users"), createUser);
router.get("/one/:id", authorizePermissions("view:users"), getUser);
router.put("/:id/edit", validateData(UserSchema), authorizePermissions("update:users"), editUser);
router.delete("/:id/delete", authorizePermissions("delete:users"), softDeleteUser);
router.post("/:id/reset-password", authorizePermissions("update:users"), resetUserPassword);

export default router;
