import express, { Router } from "express";
import { createTagController, deleteTagController, getTagController, getTagsController, updateTagController } from "../controllers/tag.controller.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { authorizePermissions } from "../middleware/authorizeMiddleware.js";

const router: Router = express.Router();

// Public / Authenticated read
router.get("/", getTagsController);
router.get("/:id", getTagController);

// Admin / Permissions required
router.post("/", requireAuth, authorizePermissions("create:tags"), createTagController);
router.put("/:id", requireAuth, authorizePermissions("update:tags"), updateTagController);
router.delete("/:id", requireAuth, authorizePermissions("delete:tags"), deleteTagController);

export default router;
