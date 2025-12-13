import express, { Router } from "express";
import { getMe, login, logout, refreshToken, register, loginNoCookie } from "../controllers/auth.controller.js";
import { requireAuth, requireRefreshToken } from "../middleware/authMiddleware.js";
import { authRateLimit } from "../middleware/rateLimitMiddleware.js";
import { validateData } from "../middleware/validationMiddleware.js";
import { userLoginSchema, userRegistrationSchema } from "../schemas/auth.schema.js";

const router: Router = express.Router();

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post("/register", authRateLimit, validateData(userRegistrationSchema), register);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user & get tokens
 * @access  Public
 */
// Login user & get tokens (Cookies)
router.post("/login", authRateLimit, validateData(userLoginSchema), login);

/**
 * @route   POST /api/v1/auth/login/token
 * @desc    Login user & get tokens (Response Body Only - No Cookies)
 * @access  Public
 */
router.post("/login/token", authRateLimit, validateData(userLoginSchema), loginNoCookie);

/**
 * @route   POST /api/v1/auth/refresh-token
 * @desc    Refresh access token
 * @access  Public (matches Refresh Token)
 */
router.post("/refresh-token", requireRefreshToken, refreshToken);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user & clear cookies
 * @access  Public
 */
router.post("/logout", logout);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current logged in user info
 * @access  Private
 */
router.get("/me", requireAuth, getMe);

export default router;
