import { Request, Response, NextFunction } from "express";
import { COOKIE_NAME, SessionPayload, verifySessionToken } from "../services/auth.service";
import { apiError } from "../utils/apiResponse";

export function extractSession(req: Request): SessionPayload | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    const verified = verifySessionToken(token);
    if (verified) return verified;
  }

  const cookieToken = req.cookies?.[COOKIE_NAME];
  if (cookieToken) {
    const verified = verifySessionToken(cookieToken);
    if (verified) return verified;
  }

  return null;
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const session = extractSession(req);
  if (!session) {
    return apiError(res, "Unauthenticated", 401);
  }
  req.admin = session;
  next();
}

export function requireRole(
  allowedRoles: Array<"super_admin" | "content_manager" | "enquiry_manager">
) {
  return (req: Request, res: Response, next: NextFunction) => {
    const session = req.admin || extractSession(req);
    if (!session) {
      return apiError(res, "Unauthenticated", 401);
    }
    if (session.role === "super_admin" || allowedRoles.includes(session.role)) {
      req.admin = session;
      return next();
    }
    return apiError(res, "Unauthorized", 403);
  };
}
