import { Request, Response } from "express";
import { testConnection } from "../config/database";
import { env } from "../config/env";

export async function getHealth(_req: Request, res: Response) {
  const isDbHealthy = await testConnection();
  const status = isDbHealthy ? 200 : 503;

  return res.status(status).json({
    status: isDbHealthy ? "healthy" : "degraded",
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
    services: {
      database: isDbHealthy ? "connected" : "disconnected",
      storage: env.STORAGE_PROVIDER,
      email: env.EMAIL_PROVIDER,
    },
  });
}
