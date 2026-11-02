import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export interface ApiResponseEnvelope<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  issues?: Array<{ field: string; message: string }>;
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

/**
 * Standardized Success Response
 */
export function sendSuccess<T extends object>(
  res: Response,
  data?: T,
  statusCode = 200,
  message?: string
): Response {
  return res.status(statusCode).json({
    success: true,
    ...(message ? { message } : {}),
    ...(data || {}),
  });
}

/**
 * Standardized Paginated List Response
 */
export function sendPaginated<T>(
  res: Response,
  itemsKey: string,
  items: T[],
  total: number,
  page: number,
  limit: number,
  extraMeta?: Record<string, unknown>
): Response {
  const totalPages = Math.ceil(total / Math.max(1, limit)) || 1;
  return res.status(200).json({
    success: true,
    [itemsKey]: items,
    total,
    page,
    limit,
    totalPages,
    ...(extraMeta || {}),
  });
}

/**
 * Standardized Error Response
 */
export function sendError(
  res: Response,
  statusCode: number,
  error: string,
  issues?: Array<{ field: string; message: string }>
): Response {
  return res.status(statusCode).json({
    success: false,
    error,
    ...(issues && issues.length > 0 ? { issues } : {}),
  });
}

/**
 * Centralized Server-Side Error Handler Middleware
 * Catches all unhandled exceptions, sanitizes internals in production,
 * and outputs consistent JSON error envelopes.
 */
export function centralizedErrorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): any {
  // Handle Zod Validation Errors
  if (err instanceof ZodError) {
    const issues = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return sendError(res, 400, 'Request validation failed.', issues);
  }

  // Handle Payload Too Large (e.g. from multer or express body-parser)
  if (err.code === 'LIMIT_FILE_SIZE' || err.type === 'entity.too.large') {
    return sendError(res, 413, 'Payload Too Large: Uploaded file or body exceeds allowed limit.');
  }

  // Secure Server Logging (Logs internal stack trace to operational console only)
  console.error('[UNHANDLED SERVER EXCEPTION]:', {
    name: err?.name,
    message: err?.message,
    code: err?.code,
    stack: err?.stack,
    timestamp: new Date().toISOString(),
  });

  const statusCode = typeof err.statusCode === 'number' ? err.statusCode : 500;

  // In production, strictly obscure internal database and server implementation details
  const isProduction = process.env.NODE_ENV === 'production';
  const publicErrorMessage = isProduction
    ? 'An internal operational error occurred. Our team has been notified.'
    : err.message || 'Internal server error.';

  return sendError(res, statusCode, publicErrorMessage);
}

