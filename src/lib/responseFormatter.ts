import { Request, Response, NextFunction } from "express";
import { getLocalDateTime } from "./utils.js";

interface ResponseBody {
  success: boolean;
  message: string;
  data?: any;
  error?: any;
  meta?: any;
  timestamp: string;
  errorCode?: string;
  httpCode?: number;
}

export const responseFormatter = (req: Request, res: Response, next: NextFunction) => {
  const originalJson = res.json;

  res.json = function (body: any): Response {
    // Prevent double formatting if already structured
    if (body && typeof body === "object" && "success" in body && "timestamp" in body && "httpCode" in body) {
      return originalJson.call(this, body);
    }

    const statusCode = res.statusCode || 200;
    const isSuccess = statusCode >= 200 && statusCode < 300;

    let message = isSuccess ? "Request processed successfully" : "An error occurred";
    let errorCode: string | undefined = undefined;
    let meta: any = undefined;
    let data = body;
    let error = undefined;

    // Helper to extract common fields if body is an object (and not null)
    if (body && typeof body === "object" && !Array.isArray(body)) {
      if (body.message && typeof body.message === "string") {
        message = body.message;
      }
      if (body.errorCode) {
        errorCode = body.errorCode;
      }
      if (body.meta) {
        meta = body.meta;
      }
    }

    if (isSuccess) {
      // If the payload strictly follows { data: ... }, use inner data
      if (body && typeof body === "object" && "data" in body) {
        data = body.data;
        // Support pagination mapping
        if ("pagination" in body) {
          meta = { ...meta, pagination: body.pagination };
        }
      }
    } else {
      // For errors, move body to error field
      data = undefined;
      error = body;

      if (body instanceof Error) {
        message = body.message;
        error = {
          message: body.message,
          name: body.name,
          stack: process.env.NODE_ENV === "development" ? body.stack : undefined,
        };
      }
    }

    const responseBody: ResponseBody = {
      success: isSuccess,
      message,
      data,
      error,
      meta,
      timestamp: getLocalDateTime(),
      errorCode,
      httpCode: statusCode,
    };

    return originalJson.call(this, responseBody);
  };

  next();
};
