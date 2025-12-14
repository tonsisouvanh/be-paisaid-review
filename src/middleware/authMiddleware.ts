import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

import { verifyRefreshToken } from "../services/token.service.js";
import { AppError } from "./errorHandler.js";
import { logger } from "../lib/logger.js";

// Extend the Request interface to include the user property
declare module "express-serve-static-core" {
  interface Request {
    user: {
      userId: string;
      roleId: number;
      role: string;
    };
    refreshTokenId?: string; // Track the ID for rotation
  }
}

export const requireAuth = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  try {
    logger.debug("--- requireAuth ---");
    // Get the access token from cookies or Authorization header
    let accessToken = req.cookies["access_token"];
    if (accessToken) {
      logger.debug("Token found in cookies");
    }

    if (!accessToken) {
      const authHeader = req.headers.authorization;
      if (authHeader) logger.debug("Token found in Authorization header");
      accessToken = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;
    }

    if (!accessToken) {
      logger.debug("No access token provided");
      return res.status(401).json({ error: "Unauthorized", message: "No access token provided" });
    }

    // Verify the access token
    logger.debug("Verifying token...");
    const payload = (await jwt.verify(accessToken, config.jwtAccessSecret)) as any;
    logger.debug(`Token verified. Payload: ${JSON.stringify(payload)}`);

    // Validate the payload structure
    if (!payload.userId || !payload.roleId) {
      logger.debug("Invalid token payload structure");
      return res.status(403).json({ error: "Forbidden", message: "Access token is invalid" });
    }
    // Set the user payload and proceed
    req.user = payload;
    return next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      logger.debug("Token expired");
      // Access token expired; let the Axios interceptor handle refreshing
      return res.status(401).json({ error: "Unauthorized", message: "Access token expired" });
    } else if (error instanceof jwt.JsonWebTokenError) {
      logger.debug("Invalid token error");
      // Invalid access token
      return res.status(403).json({ error: "Forbidden", message: "Invalid access token" });
    }

    logger.error(`Error verifying JWT: ${error}`);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const requireRefreshToken = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
  try {
    // 1. Try Cookies
    let refreshToken = req.cookies["refresh_token"];

    // 2. Try Body (common for mobile/SPA no-cookie flows)
    if (!refreshToken && req.body.refreshToken) {
      refreshToken = req.body.refreshToken;
    }

    // 3. Try Header (less common for refresh, but valid)
    if (!refreshToken) {
      const authHeader = req.headers.authorization;
      if (authHeader?.startsWith("Bearer ")) {
        refreshToken = authHeader.split(" ")[1];
      }
    }

    if (!refreshToken) {
      return res.status(403).json({ message: "Unauthorized: No refresh token provided", errorCode: "NO_REFRESH_TOKEN_PROVIDED" });
    }

    // Verify the refresh token using Service (DB check)
    const tokenRecord = await verifyRefreshToken(refreshToken);

    // Attach the user payload
    // Note: User might have changed roles, so using the DB record is safer than JWT payload
    if (!tokenRecord.user || !tokenRecord.user.role) {
      return res.status(403).json({ message: "User/Role not found for this token" });
    }

    req.user = {
      userId: tokenRecord.userId,
      roleId: tokenRecord.user.roleId as number, // schema has Int? but logic assumes existing
      role: tokenRecord.user.role.name,
    };

    req.refreshTokenId = tokenRecord.id;

    next();
  } catch (error: any) {
    // Handle specific errors (AppError)
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ message: error.message, errorCode: error.errorCode });
    }

    console.error("Refresh Token Error:", error);
    return res.status(403).json({ message: "Forbidden: Invalid refresh token" });
  }
};
