import jwt from "jsonwebtoken";
import { config } from "../config/env";

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface TokenPayload {
  userId: string;
  roleId: number;
  role: string;
}

export const generateTokens = (payload: TokenPayload): TokenPair => {
  const accessToken = jwt.sign(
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

  const refreshToken = jwt.sign(
    {
      userId: payload.userId,
      roleId: payload.roleId,
      role: payload.role,
    },
    config.jwtRefreshSecret,
    {
      expiresIn: config.jwtRefreshExpiry,
    } as jwt.SignOptions
  );

  return { accessToken, refreshToken };
};
