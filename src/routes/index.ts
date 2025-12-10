import express from "express";
import uploadRoutes from "./upload.route";

import authRoutes from "./auth.route";
import userRoutes from "./user.route";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/upload", uploadRoutes);

export default router;
