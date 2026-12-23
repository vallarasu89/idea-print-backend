import { Request, Response } from "express";
import { AdminUser } from "../models";
import { ensureDbInitialized } from "../config/dbInit";
import { env } from "../config/env";
import {
  COOKIE_NAME,
  createSessionToken,
  hashPassword,
  verifyPassword,
} from "../services/auth.service";
import { changePasswordSchema, loginSchema } from "../validators/auth.validator";
import { apiError, apiSuccess, handleRouteError } from "../utils/apiResponse";

export async function login(req: Request, res: Response) {
  try {
    await ensureDbInitialized();
    const validation = loginSchema.safeParse(req.body);
    if (!validation.success) {
      return apiError(res, "Invalid credentials format", 400);
    }

    const { email, password } = validation.data;
    const admin = await AdminUser.findOne({ where: { email: email.toLowerCase() } });
    if (!admin || !admin.is_active) {
      return apiError(res, "Invalid email or password", 401);
    }

    const isValid = await verifyPassword(password, admin.password_hash);
    if (!isValid) {
      return apiError(res, "Invalid email or password", 401);
    }

    await admin.update({ last_login_at: new Date() });

    const payload = {
      userId: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };

    const token = createSessionToken(payload);

    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: env.SESSION_MAX_AGE_SECONDS * 1000,
    });

    return apiSuccess(res, { user: payload, token }, "Logged in successfully");
  } catch (err) {
    return handleRouteError(res, err, "Login failed");
  }
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie(COOKIE_NAME, { path: "/" });
  return apiSuccess(res, null, "Logged out successfully");
}

export async function me(req: Request, res: Response) {
  try {
    await ensureDbInitialized();
    const admin = await AdminUser.findByPk(req.admin!.userId, {
      attributes: ["id", "name", "email", "role", "is_active", "last_login_at"],
    });
    if (!admin || !admin.is_active) {
      return apiError(res, "Account inactive or not found", 401);
    }
    return apiSuccess(res, { user: admin });
  } catch (err) {
    return handleRouteError(res, err, "Failed to fetch admin profile");
  }
}

export async function changePassword(req: Request, res: Response) {
  try {
    await ensureDbInitialized();
    const validation = changePasswordSchema.safeParse(req.body);
    if (!validation.success) {
      return apiError(res, "Validation failed", 400);
    }

    const admin = await AdminUser.findByPk(req.admin!.userId);
    if (!admin) return apiError(res, "User not found", 404);

    const isValid = await verifyPassword(validation.data.currentPassword, admin.password_hash);
    if (!isValid) {
      return apiError(res, "Current password is incorrect", 400);
    }

    const newHash = await hashPassword(validation.data.newPassword);
    await admin.update({ password_hash: newHash });

    return apiSuccess(res, null, "Password updated successfully");
  } catch (err) {
    return handleRouteError(res, err, "Failed to change password");
  }
}
