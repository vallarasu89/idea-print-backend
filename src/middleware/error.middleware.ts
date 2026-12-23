import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { apiError, handleRouteError } from "../utils/apiResponse";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return apiError(res, "Uploaded file exceeds maximum allowed size", 400);
    }
    if (err.code === "LIMIT_FILE_COUNT") {
      return apiError(res, "Too many files uploaded at once", 400);
    }
    return apiError(res, err.message, 400);
  }

  return handleRouteError(res, err, "Internal server error");
}
