import express from "express";

import amenityRoutes from "./amenity.route.js";
import authRoutes from "./auth.route.js";
import masterRoutes from "./master.route.js";
import rbacRoutes from "./rbac.route.js";
import tagRoutes from "./tag.route.js";
import uploadRoutes from "./upload.route.js";
import userRoutes from "./user.route.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/upload", uploadRoutes);
router.use("/amenities", amenityRoutes);
router.use("/admin", rbacRoutes);
router.use("/master", masterRoutes);
router.use("/tags", tagRoutes);

export default router;
