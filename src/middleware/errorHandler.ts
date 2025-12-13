import { Request, Response, NextFunction } from "express";
import { Prisma } from "../generated/client/client.js";
import { handlePrismaError } from "../lib/utils.js";
import { ErrorCodes } from "../config/errorCodes.js";

// Custom Application Error Class
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errorCode: string;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number = 500, errorCode: string = ErrorCodes.INTERNAL_SERVER_ERROR, isOperational: boolean = true) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this);
  }
}

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction): void => {
  let statusCode = 500;
  let message = "An unexpected error occurred";
  let errorCode: string = ErrorCodes.INTERNAL_SERVER_ERROR;
  let meta: any = undefined;

  // 1. Handle Known App Errors
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errorCode = err.errorCode;
  }
  // 2. Handle Prisma Errors
  else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const prismaError = handlePrismaError(err);
    statusCode = prismaError.statusCode;
    message = prismaError.message;
    errorCode = err.code;
    meta = err.meta;
  }
  // 3. Handle Standard Errors
  else if (err instanceof Error) {
    message = err.message;
    // Check if error has a status code (e.g. from 3rd party libs)
    if ("status" in err && typeof (err as any).status === "number") {
      statusCode = (err as any).status;
    }
  }

  // Log error (consider using a proper logger like winston/pino in production)
  console.error(`[Error] ${req.method} ${req.path}:`, err);

  // Construct response payload
  // The responseFormatter middleware will take this and wrap it in the standard response structure
  // i.e., { success: false, error: { ...payload }, ... }
  const payload = {
    message,
    errorCode,
    meta,
    // Include stack trace development
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  };

  res.status(statusCode).json(payload);
};
