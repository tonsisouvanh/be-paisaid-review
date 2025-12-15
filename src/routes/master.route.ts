import express, { Router } from "express";
import {
  createDistrictController,
  createProvinceController,
  deleteDistrictController,
  deleteProvinceController,
  getDistrictController,
  getDistrictsController,
  getProvinceController,
  getProvincesController,
  updateDistrictController,
  updateProvinceController,
} from "../controllers/master.controller.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { authorizePermissions } from "../middleware/authorizeMiddleware.js";

const router: Router = express.Router();

// ==========================================
// 1. PROVINCES
// ==========================================
// Public / Authenticated read
router.get("/provinces", getProvincesController);
router.get("/provinces/:id", getProvinceController);

// Admin / Registrar only
router.post("/provinces", requireAuth, authorizePermissions("create:provinces"), createProvinceController);
router.put("/provinces/:id", requireAuth, authorizePermissions("update:provinces"), updateProvinceController);
router.delete("/provinces/:id", requireAuth, authorizePermissions("delete:provinces"), deleteProvinceController);

// ==========================================
// 2. DISTRICTS
// ==========================================
// Public / Authenticated read
router.get("/districts", getDistrictsController);
router.get("/districts/:id", getDistrictController);

// Admin / Registrar only
router.post("/districts", requireAuth, authorizePermissions("create:districts"), createDistrictController);
router.put("/districts/:id", requireAuth, authorizePermissions("update:districts"), updateDistrictController);
router.delete("/districts/:id", requireAuth, authorizePermissions("delete:districts"), deleteDistrictController);

export default router;
