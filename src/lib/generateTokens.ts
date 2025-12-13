import jwt from "jsonwebtoken";
import { config } from "../config/env.js";

export interface TokenPayload {
  userId: string;
  roleId: number;
  role: string;
}

// Generate ONLY Access Token (JWT)
// Refresh tokens are now handled via TokenService (Opaque/DB)
export const generateAccessToken = (payload: TokenPayload): string => {
  return jwt.sign(
    {
      userId: payload.userId,
      roleId: payload.roleId,
      role: payload.role,
    },
    config.jwtAccessSecret,
    {
      expiresIn: config.jwtAccessExpiry,
    } as jwt.SignOptions
  );
};
