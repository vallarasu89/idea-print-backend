import { Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { logger } from "./logger";

export function apiSuccess<T>(
  res: Response,
  data: T,
  message = "Request completed successfully",
  meta?: Record<string, unknown>,
  status = 200
) {
  return res.status(status).json({
    success: true,
    message,
    data,
    meta: meta || {},
  });
}

export function apiError(
  res: Response,
  message = "Unable to complete the request",
  status = 400,
  errors: string[] | Record<string, string[]> = []
) {
  const requestId = uuidv4();
  logger.warn(`API Error [${status}]: ${message}`, { requestId, errors });
  return res.status(status).json({
    success: false,
    message,
    errors: Array.isArray(errors) ? errors : [errors],
    requestId,
  });
}

export function handleRouteError(
  res: Response,
  error: unknown,
  customMessage = "Internal server error"
) {
  const requestId = uuidv4();
  logger.error(`Unhandled API Error: ${customMessage}`, {
    requestId,
    error: error instanceof Error ? error.message : error,
    stack: error instanceof Error ? error.stack : undefined,
  });

  return res.status(500).json({
    success: false,
    message: customMessage,
    errors: [error instanceof Error ? error.message : "Unexpected error occurred"],
    requestId,
  });
}
