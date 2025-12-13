import express, { Router } from "express";
import { create, getAmenities, getAmenity, remove, update } from "../controllers/amenity.controller";
import { requireAuth } from "../middleware/authMiddleware";
import { authorizePermissions } from "../middleware/authorizeMiddleware";
import { validateData } from "../middleware/validationMiddleware";
import { AmenitySchema } from "../schemas/amenity.schema";

const router: Router = express.Router();

// Public / Authenticated Read Access
router.get("/", requireAuth, getAmenities);
router.get("/:id", requireAuth, getAmenity);

// Admin / Staff Write Access
router.post("/", requireAuth, authorizePermissions("manage:amenities"), validateData(AmenitySchema), create);
router.put("/:id", requireAuth, authorizePermissions("manage:amenities"), validateData(AmenitySchema), update);
router.delete("/:id", requireAuth, authorizePermissions("manage:amenities"), remove);

export default router;
