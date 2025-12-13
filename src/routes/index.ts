import express from "express";
import uploadRoutes from "./upload.route";

import authRoutes from "./auth.route";
import userRoutes from "./user.route";
import amenityRoutes from "./amenity.route";
import rbacRoutes from "./rbac.route";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/upload", uploadRoutes);
router.use("/amenities", amenityRoutes);
router.use("/rbac", rbacRoutes);

export default router;
