import { PrismaClient } from "../generated/client";
import { Request } from "express";

const prisma = new PrismaClient();

interface ErrorLogData {
  endpoint: string;
  requestBody?: Record<string, any>;
  errorMessage: string;
  stackTrace?: string;
}

export const createErrorLog = async (data: ErrorLogData) => {
  try {
    await prisma.errorLog.create({
      data: {
        endpoint: data.endpoint,
        requestBody: data.requestBody ?? {},
        errorMessage: data.errorMessage,
        stackTrace: data.stackTrace,
        createdAt: new Date(),
      },
    });
  } catch (error) {
    console.error("Failed to create error log:", error);
    throw new Error("Could not create error log");
  }
};

// Convenience function to create error log from Express request and error
export const createErrorLogFromRequest = async (req: Request, error: any) => {
  await createErrorLog({
    endpoint: req.originalUrl,
    requestBody: JSON.parse(JSON.stringify(req.body || {})),
    errorMessage: error.message || "Unknown error",
    stackTrace: error.stack,
  });
};
