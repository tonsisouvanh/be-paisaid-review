import express from "express";
import uploadRoutes from "./upload.route";

const router = express.Router();

// const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });

router.use("/upload", uploadRoutes);

export default router;
