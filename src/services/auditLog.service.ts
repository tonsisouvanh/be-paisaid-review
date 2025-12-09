import { PrismaClient } from "../generated/client";
import { Request } from "express";

const prisma = new PrismaClient();

interface AuditLogData {
  userId: number | null;
  action: string;
  entityType: string;
  entityId?: number | null;
  method?: string;
  url?: string;
  ipAddress?: string;
  userAgent?: string;
  details?: Record<string, any>;
}

export const createAuditLog = async (data: AuditLogData) => {
  try {
    await prisma.auditLog.create({
      data: {
        userId: data.userId,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId ?? null,
        method: data.method,
        url: data.url,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        details: data.details,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  } catch (error) {
    console.error("Failed to create audit log:", error);
    throw new Error("Could not create audit log");
  }
};

// Convenience function to create audit log from Express request
export const createAuditLogFromRequest = async (req: Request, action: string, entityType: string, entityId?: number | null, details?: Record<string, any>) => {
  await createAuditLog({
    userId: (req.user as { userId: number } | undefined)?.userId ?? null,
    action,
    entityType,
    entityId,
    method: req.method,
    url: req.originalUrl,
    ipAddress: req.ip,
    userAgent: req.get("User-Agent"),
    details,
  });
};
