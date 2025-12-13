import express, { Router } from "express";
import { create, getAmenities, getAmenity, remove, update } from "../controllers/amenity.controller.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { authorizePermissions } from "../middleware/authorizeMiddleware.js";
import { validateData } from "../middleware/validationMiddleware.js";
import { AmenitySchema } from "../schemas/amenity.schema.js";

const router: Router = express.Router();

// Public / Authenticated Read Access
router.get("/", requireAuth, getAmenities);
router.get("/:id", requireAuth, getAmenity);

// Admin / Staff Write Access
router.post("/", requireAuth, authorizePermissions("manage:amenities"), validateData(AmenitySchema), create);
router.put("/:id", requireAuth, authorizePermissions("manage:amenities"), validateData(AmenitySchema), update);
router.delete("/:id", requireAuth, authorizePermissions("manage:amenities"), remove);

export default router;
