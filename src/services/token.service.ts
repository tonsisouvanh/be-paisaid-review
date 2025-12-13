import crypto from "crypto";
import { add } from "date-fns";
import { prisma } from "../lib/prisma.js";
import { generateAccessToken } from "../lib/generateTokens.js";
import { AppError } from "../middleware/errorHandler.js";
import { ErrorCodes } from "../config/errorCodes.js";
import { logger } from "../lib/logger.js";

// Calculate expiry date (7 days from now)
// Ideally this matches the cookie/jwt config
const REFRESH_TOKEN_DAYS = 7;

/**
 * Generate Access Token (JWT) and Refresh Token (Opaque/DB-backed)
 */
export const generateAuthTokens = async (user: { id: string; roleId: number; role: { name: string } }) => {
  // 1. Generate Access Token (Stateless JWT)
  const accessToken = generateAccessToken({
    userId: user.id,
    roleId: user.roleId,
    role: user.role.name,
  });

  // 2. Generate Refresh Token (Stateful Opaque)
  const tokenSecret = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(tokenSecret).digest("hex");

  // Note: stored in DB as UTC. If your local time is UTC+7, this will appear 7 hours "behind" but is correct.
  const expiresAt = add(new Date(), { days: REFRESH_TOKEN_DAYS });

  logger.info(`Generating Refresh Token | Expires (UTC): ${expiresAt.toISOString()} | Local estimate: ${expiresAt.toLocaleString()}`);

  const refreshTokenRecord = await prisma.refreshToken.create({
    data: {
      userId: user.id,
      hashedToken,
      expiresAt,
    },
  });

  // Format: tokenId.secret
  const refreshToken = `${refreshTokenRecord.id}.${tokenSecret}`;

  return { accessToken, refreshToken };
};

/**
 * Verify a Refresh Token (Opaque)
 * Checks DB for existence, revocation, expiry, and hash match.
 * Also handles Reuse Detection (if revoked token is used).
 */
export const verifyRefreshToken = async (tokenString: string) => {
  if (!tokenString.includes(".")) {
    throw new AppError("Invalid refresh token format", 400, ErrorCodes.INVALID_TOKEN);
  }

  const [tokenId, tokenSecret] = tokenString.split(".");

  const tokenRecord = await prisma.refreshToken.findUnique({
    where: { id: tokenId },
    include: { user: { include: { role: true } } },
  });

  if (!tokenRecord) {
    throw new AppError("Refresh token not found", 401, ErrorCodes.INVALID_TOKEN);
  }

  // 1. Check if Revoked (Reuse Detection)
  if (tokenRecord.revoked) {
    // CRITICAL: Token reuse detected!
    // Security Policy: Revoke ALL tokens for this user family or just warn?
    // Aggressive: Revoke all tokens for the user to force re-login.
    await revokeAllUserTokens(tokenRecord.userId);

    // Ideally log this security event
    console.error(`[Security] Refresh Token Reuse Detected for User ${tokenRecord.userId}. All tokens revoked.`);

    throw new AppError("Refresh token reuse detected", 403, ErrorCodes.REFRESH_TOKEN_STATE_INVALID);
  }

  // 2. Check Hash
  const hash = crypto.createHash("sha256").update(tokenSecret).digest("hex");
  if (hash !== tokenRecord.hashedToken) {
    throw new AppError("Invalid refresh token", 401, ErrorCodes.INVALID_TOKEN);
  }

  // 3. Check Expiry
  if (new Date() > tokenRecord.expiresAt) {
    // Optionally auto-cleanup
    throw new AppError("Refresh token expired", 401, ErrorCodes.TOKEN_EXPIRED);
  }

  return tokenRecord;
};

/**
 * Revoke a specific refresh token
 */
export const revokeRefreshToken = async (tokenId: string, replacedBy?: string) => {
  try {
    return await prisma.refreshToken.update({
      where: { id: tokenId },
      data: {
        revoked: true,
        replacedBy,
      },
    });
  } catch (error: any) {
    // P2025: Record to update not found.
    if (error.code === "P2025") {
      logger.warn(`Revoke failed: Token ${tokenId} not found`);
      return null;
    }
    throw error;
  }
};

/**
 * Revoke all tokens for a user
 */
export const revokeAllUserTokens = async (userId: string) => {
  return prisma.refreshToken.updateMany({
    where: { userId },
    data: { revoked: true },
  });
};

/**
 * Rotate Refresh Token
 * Revokes old one, creates new one.
 */
export const rotateRefreshToken = async (oldTokenId: string, user: { id: string; roleId: number; role: { name: string } }) => {
  // 1. Revoke old
  // We can't know the NEW ID yet, so we have to do it in order or update replacedBy later.
  // Actually, we usually create new first to get ID? No, safe to just create new.

  // Create NEW
  const { accessToken, refreshToken: newRefreshToken } = await generateAuthTokens(user);

  // Extract new ID from new token string
  const newTokenId = newRefreshToken.split(".")[0];

  // Update OLD to point to NEW (replacedBy) AND Revoke
  await revokeRefreshToken(oldTokenId, newTokenId);

  return { accessToken, refreshToken: newRefreshToken };
};
