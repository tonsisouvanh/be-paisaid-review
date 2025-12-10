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

// import { Response } from "express";

// export const ACCESS_TOKEN_COOKIE_MAX_AGE_PROD = 15 * 60 * 1000; // 15 minutes
// export const REFRESH_TOKEN_COOKIE_MAX_AGE_PROD = 7 * 24 * 60 * 60 * 1000; // 7 days
// export const ACCESS_TOKEN_COOKIE_MAX_AGE_DEV = 3 * 60 * 1000; // 3 minutes
// export const REFRESH_TOKEN_COOKIE_MAX_AGE_DEV = 60 * 60 * 1000; // 1 hour
// const DOMAIN = "unitel.com.la";
// export const setAccessTokenCookie = (res: Response, accessToken: string): void => {
//   res.cookie("access_token", accessToken, {
//     httpOnly: process.env.NODE_ENV === "production",
//     secure: process.env.NODE_ENV === "production",
//     sameSite: "lax",
//     domain: process.env.NODE_ENV === "production" ? DOMAIN : undefined,
//     path: "/",
//     maxAge: process.env.NODE_ENV === "production" ? ACCESS_TOKEN_COOKIE_MAX_AGE_PROD : ACCESS_TOKEN_COOKIE_MAX_AGE_DEV,
//   });
// };

// export const setRefreshTokenCookie = (res: Response, refreshToken: string): void => {
//   res.cookie("refresh_token", refreshToken, {
//     httpOnly: process.env.NODE_ENV === "production",
//     secure: process.env.NODE_ENV === "production",
//     sameSite: "lax",
//     domain: process.env.NODE_ENV === "production" ? DOMAIN : undefined,
//     path: "/",
//     maxAge: process.env.NODE_ENV === "production" ? REFRESH_TOKEN_COOKIE_MAX_AGE_PROD : REFRESH_TOKEN_COOKIE_MAX_AGE_DEV,
//   });
// };

// export const clearAccessToken = (res: Response): void => {
//   res.clearCookie("access_token", {
//     httpOnly: process.env.NODE_ENV === "production",
//     secure: process.env.NODE_ENV === "production",
//     sameSite: "lax",
//     domain: process.env.NODE_ENV === "production" ? DOMAIN : undefined,
//     path: "/",
//   });
// };

// export const clearRefreshToken = (res: Response): void => {
//   res.clearCookie("refresh_token", {
//     httpOnly: process.env.NODE_ENV === "production",
//     secure: process.env.NODE_ENV === "production",
//     sameSite: "lax",
//     domain: process.env.NODE_ENV === "production" ? DOMAIN : undefined,
//     path: "/",
//   });
// };
