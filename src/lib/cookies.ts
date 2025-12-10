import { Response } from "express";
// Token lifetimes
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

const DOMAIN = process.env.BASE_DOMAIN || "unitel.com.la";
const isProd = process.env.NODE_ENV === "production";

type TokenType = "access" | "refresh";

// Get cookie options based on type
const getCookieOptions = (type: TokenType) => ({
  httpOnly: isProd,
  secure: isProd,
  sameSite: "lax" as const,
  domain: isProd ? DOMAIN : undefined,
  path: `/`,
  maxAge: isProd ? COOKIE_MAX_AGE[type].prod : COOKIE_MAX_AGE[type].dev,
});

// Set cookies
export const setAccessTokenCookie = (res: Response, token: string): void => {
  res.cookie("access_token", token, getCookieOptions("access"));
};

export const setRefreshTokenCookie = (res: Response, token: string): void => {
  res.cookie("refresh_token", token, getCookieOptions("refresh"));
};

// Clear cookies
export const clearAccessToken = (res: Response): void => {
  res.clearCookie("access_token", {
    ...getCookieOptions("access"),
    maxAge: undefined,
  });
};

export const clearRefreshToken = (res: Response): void => {
  res.clearCookie("refresh_token", {
    ...getCookieOptions("refresh"),
    maxAge: undefined,
  });
};
