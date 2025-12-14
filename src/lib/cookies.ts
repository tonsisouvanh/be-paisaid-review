import { CookieOptions, Response } from "express";

// Token lifetimes
const COOKIE_MAX_AGE = {
  access: {
    prod: 15 * 60 * 1000, // 15 minutes
    dev: 7 * 24 * 60 * 60 * 1000, // 7 days (for dev comfort)
  },
  refresh: {
    prod: 7 * 24 * 60 * 60 * 1000, // 7 days
    dev: 10 * 24 * 60 * 60 * 1000, // 10 days
  },
};

const DOMAIN = process.env.BASE_DOMAIN || "paisaid.com.la";
const isProd = process.env.NODE_ENV === "production";

type TokenType = "access" | "refresh";

// Get base cookie options (used for both setting and clearing)
// enforces httpOnly: true for security across all environments
const getCookieOptions = (type: TokenType): CookieOptions => {
  const options: CookieOptions = {
    httpOnly: true, // Always true to prevent XSS
    secure: isProd, // HTTPS only in production
    sameSite: "lax", // Reasonable default for API/SPA
    domain: isProd ? DOMAIN : undefined,
    path: "/",
  };

  // Only add maxAge when setting the cookie (not strictly needed for avoiding it in clear, but good for type safety)
  // For clearing, we can just ignore maxAge or overwrite it, but the base options should match "path" and "domain".
  return options;
};

// Set cookies
export const setAccessTokenCookie = (res: Response, token: string): void => {
  const options = getCookieOptions("access");
  res.cookie("access_token", token, {
    ...options,
    maxAge: isProd ? COOKIE_MAX_AGE.access.prod : COOKIE_MAX_AGE.access.dev,
  });
};

export const setRefreshTokenCookie = (res: Response, token: string): void => {
  const options = getCookieOptions("refresh");
  res.cookie("refresh_token", token, {
    ...options,
    maxAge: isProd ? COOKIE_MAX_AGE.refresh.prod : COOKIE_MAX_AGE.refresh.dev,
  });
};

// Clear cookies
// Note: Clearing requires the same 'path' and 'domain' options as when the cookie was set.
export const clearAccessToken = (res: Response): void => {
  const options = getCookieOptions("access");
  res.clearCookie("access_token", options);
};

export const clearRefreshToken = (res: Response): void => {
  const options = getCookieOptions("refresh");
  res.clearCookie("refresh_token", options);
};
