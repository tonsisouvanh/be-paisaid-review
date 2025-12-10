import bcrypt from "bcrypt";
import { Request, Response } from "express";
import { ErrorCodes } from "../config/errorCodes";
import { clearAccessToken, clearRefreshToken, setAccessTokenCookie, setRefreshTokenCookie } from "../lib/cookies";
import { generateTokens } from "../lib/generateTokens";
import { logger } from "../lib/logger";
import { prisma } from "../lib/prisma"; // Adjust path if needed

/**
 * Register a new user
 */
export const register = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { username, password, fullName } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findFirst({
      where: { username },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Username already exists",
        errorCode: ErrorCodes.USERNAME_EXISTS,
      });
    }

    // Default role: User (id=3 based on seed, but better to query by name)
    const userRole = await prisma.role.findFirst({ where: { name: "User" } });
    if (!userRole) {
      return res.status(500).json({ message: "Default role not found" });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const newUser = await prisma.user.create({
      data: {
        username,
        passwordHash,
        fullName,
        roleId: userRole.id,
        // rank and isActive defaults? Schema doesn't have default for rank, let's assume optional or provide placeholder
        rank: "Private", // Placeholder
        isActive: true,
      },
    });

    logger.info(`User registered: ${newUser.username}`);

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser.id,
        username: newUser.username,
        fullName: newUser.fullName,
      },
    });
  } catch (error) {
    logger.error("Register Error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Login user
 */
export const login = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { username, password } = req.body;

    // Find user
    const user = await prisma.user.findFirst({
      where: { username },
      include: { role: true },
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
        errorCode: ErrorCodes.INVALID_CREDENTIALS,
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Account is inactive",
        errorCode: ErrorCodes.ACCOUNT_INACTIVE,
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid credentials",
        errorCode: ErrorCodes.INVALID_CREDENTIALS,
      });
    }

    if (!user.role || !user.roleId) {
      return res.status(403).json({
        message: "User has no role assigned",
        errorCode: ErrorCodes.NO_ROLE_ASSIGNED,
      });
    }

    // Generate tokens
    const tokens = generateTokens({
      userId: user.id,
      roleId: user.roleId,
      role: user.role.name,
    });

    // Set cookies
    setAccessTokenCookie(res, tokens.accessToken);
    setRefreshTokenCookie(res, tokens.refreshToken);

    logger.info(`User logged in: ${user.username}`);

    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role.name,
      },
      tokens, // Optional: return tokens in body as well for mobile/non-cookie clients
    });
  } catch (error) {
    logger.error("Login Error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Refresh Access Token
 */
export const refreshToken = async (req: Request, res: Response): Promise<Response> => {
  try {
    // req.user is populated by requireRefreshToken middleware
    const userPayload = req.user;

    // Double check user still exists and hasn't been banned/changed role
    const user = await prisma.user.findUnique({
      where: { id: userPayload.userId },
      include: { role: true },
    });

    if (!user || user.roleId !== userPayload.roleId || !user.role) {
      return res.status(403).json({ message: "Invalid refresh token state" });
    }

    // Generate new TOKENS (Rotate both? or just access? Usually just access, but rotating refresh is safer)
    // Let's just rotate access token for now, keeping refresh token until it expires,
    // OR rotate both. The generateTokens function creates BOTH.
    // Generate new TOKENS
    const tokens = generateTokens({
      userId: user.id,
      roleId: user.roleId,
      role: user.role.name,
    });

    // If cookies are supported/used (appType check was removed, but we can check if cookie existed)
    // We just set them always if this endpoint handles mixed clients, or strictly based on "login" vs "login/token"
    // Since this is a shared endpoint, we can attempt to set cookies. If the client ignores them (React w/o credentials), that's fine.
    // BUT to support Rotation for No-Cookie clients, we MUST return the new RefreshToken in the body.
    setAccessTokenCookie(res, tokens.accessToken);
    setRefreshTokenCookie(res, tokens.refreshToken); // ROTATE: Set new refresh token cookie

    return res.status(200).json({
      message: "Token refreshed",
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken, // Return new refresh token for client to update localStorage
    });
  } catch (error) {
    logger.error("RefreshToken Error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Logout
 */
export const logout = async (req: Request, res: Response): Promise<Response> => {
  clearAccessToken(res);
  clearRefreshToken(res);
  return res.status(200).json({ message: "Logged out successfully" });
};

/**
 * Login without cookies (returns tokens in body)
 */
export const loginNoCookie = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { username, password } = req.body;

    const user = await prisma.user.findFirst({
      where: { username },
      include: { role: true },
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
        errorCode: ErrorCodes.INVALID_CREDENTIALS,
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Account is inactive",
        errorCode: ErrorCodes.ACCOUNT_INACTIVE,
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid credentials",
        errorCode: ErrorCodes.INVALID_CREDENTIALS,
      });
    }

    if (!user.role || !user.roleId) {
      return res.status(403).json({
        message: "User has no role assigned",
        errorCode: ErrorCodes.NO_ROLE_ASSIGNED,
      });
    }

    const tokens = generateTokens({
      userId: user.id,
      roleId: user.roleId,
      role: user.role.name,
    });

    logger.info(`User logged in (no-cookie): ${user.username}`);

    return res.status(200).json({
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role.name,
      },
      tokens,
    });
  } catch (error) {
    logger.error("Login No Cookie Error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Get Current User
 */
export const getMe = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { userId } = req.user;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    if (!user || !user.role) {
      return res.status(404).json({ message: "User not found or has no role" });
    }

    // Flatten permissions
    const permissions = user.role.permissions.map((rp) => rp.permission.slug);

    return res.status(200).json({
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role.name,
      permissions,
    });
  } catch (error) {
    logger.error("GetMe Error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
