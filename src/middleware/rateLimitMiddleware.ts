import { Request, Response } from "express";
import rateLimit from "express-rate-limit";
// Reusable rate limiter factory
const rateLimiterMiddleware = (options: any = {}) => {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    max = 100, // Max requests per window
    message = "Too many requests, please try again later.",
    keyGenerator = (req: Request) => req.ip, // Default to IP
  } = options;
  return rateLimit({
    windowMs,
    max,
    message: (req: Request, res: Response) => ({
      error: "Rate limit exceeded",
      message,
      retryAfter: Math.ceil(((res.getHeader("X-RateLimit-Reset") as number) * 1000 - Date.now()) / 1000),
    }),
    keyGenerator,
    headers: true, // Include X-RateLimit-* headers
    handler: (req, res, next, options) => {
      res.status(429).json(options.message(req, res));
    },
  });
};

export const globalApiRateLimit = rateLimiterMiddleware({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Max 100 requests per 15 minutes per IP
  message: { status: "error", message: "Too many requests, please try again after 15 minutes." },
  standardHeaders: true,
  legacyHeaders: false,
  // Don’t count preflight, health checks, static files
  skip: (req: Request) => req.method === "OPTIONS" || req.path.startsWith("/uploads") || req.path.startsWith("/health"),
});

export const authRateLimit = rateLimiterMiddleware({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs for auth routes
  message: {
    status: "error",
    message: "Too many login/register attempts. Please try again after 15 minutes.",
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

export default rateLimiterMiddleware;
