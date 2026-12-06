import type { NextFunction, Request, RequestHandler, Response } from "express";
import { env } from "../config/env.js";

export interface HttpError extends Error {
  statusCode?: number;
  status?: number;
  code?: string;
  type?: string;
  details?: unknown;
  isOperational?: boolean;
}

export class ApiError extends Error implements HttpError {
  statusCode: number;
  code?: string;
  details?: unknown;
  isOperational = true;

  constructor(statusCode: number, message: string, options?: { code?: string; details?: unknown }) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.code = options?.code;
    this.details = options?.details;
  }
}

/**
 * Wraps async Express route handlers so rejected promises reach errorHandler.
 */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown> | unknown): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
    code: "ROUTE_NOT_FOUND",
  });
};

function resolveErrorPayload(err: HttpError): {
  statusCode: number;
  message: string;
  code?: string;
  details?: unknown;
} {
  // Express JSON body parser syntax error
  if (err instanceof SyntaxError && ("body" in err || err.type === "entity.parse.failed")) {
    return { statusCode: 400, message: "Invalid JSON request body", code: "INVALID_JSON" };
  }

  if (err.type === "entity.too.large") {
    return { statusCode: 413, message: "Request payload exceeds the size limit", code: "PAYLOAD_TOO_LARGE" };
  }

  // JWT verification failures
  if (err.name === "TokenExpiredError") {
    return { statusCode: 401, message: "Authentication token has expired", code: "TOKEN_EXPIRED" };
  }
  if (err.name === "JsonWebTokenError") {
    return { statusCode: 401, message: "Invalid authentication token", code: "INVALID_TOKEN" };
  }

  // Prisma known / validation / connection errors
  if (err.code === "P2025") {
    return { statusCode: 404, message: "Record not found", code: "P2025" };
  }
  if (err.code === "P2002") {
    return { statusCode: 409, message: "Duplicate record conflict", code: "P2002" };
  }
  if (err.code === "P2003") {
    return { statusCode: 400, message: "Invalid related record reference", code: "P2003" };
  }
  if (err.code === "P2000" || err.code === "P2011" || err.code === "P2012") {
    return { statusCode: 400, message: "Invalid or missing field value", code: err.code };
  }
  if (err.name === "PrismaClientValidationError") {
    return { statusCode: 400, message: "Invalid database query parameters", code: "PRISMA_VALIDATION" };
  }
  if (err.name === "PrismaClientInitializationError") {
    return { statusCode: 503, message: "Database connection unavailable", code: "DB_UNAVAILABLE" };
  }

  const rawStatus = err.statusCode ?? err.status;
  const statusCode = typeof rawStatus === "number" && rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;

  if (statusCode >= 500 && !err.isOperational && env.nodeEnv === "production") {
    return { statusCode, message: "Internal server error", code: err.code || "INTERNAL_ERROR" };
  }

  return {
    statusCode,
    message: err.message || "Internal server error",
    code: err.code,
    details: err.details,
  };
}

export const errorHandler = (err: HttpError, req: Request, res: Response, next: NextFunction): void => {
  if (res.headersSent) {
    next(err);
    return;
  }

  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);

  const resolved = resolveErrorPayload(err);
  const body: Record<string, unknown> = {
    success: false,
    error: resolved.message,
  };

  if (resolved.code) body.code = resolved.code;
  if (resolved.details !== undefined) body.details = resolved.details;
  if (env.nodeEnv !== "production" && err.stack && resolved.statusCode >= 500) {
    body.stack = err.stack;
  }

  res.status(resolved.statusCode).json(body);
};
