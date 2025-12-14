import express from "express";
import uploadRoutes from "./upload.route.js";

import authRoutes from "./auth.route.js";
import userRoutes from "./user.route.js";
import amenityRoutes from "./amenity.route.js";
import rbacRoutes from "./rbac.route.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/upload", uploadRoutes);
router.use("/amenities", amenityRoutes);
router.use("/admin", rbacRoutes);

export default router;
