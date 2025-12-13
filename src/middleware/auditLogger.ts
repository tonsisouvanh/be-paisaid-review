import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma.js";
import { getLocalDateTime } from "../lib/utils.js";

interface AuditLogOptions {
  action: string;
  entityType: string;
  entityId?: number;
  details?: Record<string, any>;
}

export const auditLogger = (options: AuditLogOptions) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Capture response data
      const originalJson = res.json;
      let responseData: any;

      res.json = function (data) {
        responseData = data;
        return originalJson.call(this, data);
      };

      // Proceed to next middleware/route
      await next();

      // Log only if the response is successful (status 2xx)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const userId = req.user?.userId || null;
        const ipAddress = req.ip || req.headers["x-forwarded-for"] || null;
        const userAgent = req.get("user-agent") || null;

        // Prepare audit log details
        const auditDetails = {
          ...options.details,
          requestBody: req.body ? sanitizeBody(req.body) : null,
          responseData: responseData ? sanitizeBody(responseData) : null,
        };

        await prisma.auditLog.create({
          data: {
            userId,
            action: options.action,
            entityType: options.entityType,
            entityId: options.entityId || responseData?.data?.id || responseData?.deletedPosition?.id || null,
            method: req.method,
            url: req.originalUrl,
            ipAddress: Array.isArray(ipAddress) ? ipAddress[0] : ipAddress,
            userAgent,
            details: auditDetails,
            createdAt: getLocalDateTime(),
          },
        });
      }
    } catch (error) {
      console.error("Audit logging error:", error);
      // Don't block the request
    }
  };
};

// Sanitize sensitive fields (e.g., passwords)
const sanitizeBody = (body: any): any => {
  if (!body || typeof body !== "object") return body;
  const sanitized = { ...body };
  // Add sensitive fields to exclude
  const sensitiveFields = ["password", "token"];
  sensitiveFields.forEach((field) => {
    if (field in sanitized) {
      sanitized[field] = "[REDACTED]";
    }
  });
  return sanitized;
};
