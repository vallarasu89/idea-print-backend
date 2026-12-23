import rateLimit from "express-rate-limit";
import { env } from "../config/env";

const enabled = env.RATE_LIMIT_ENABLED === "true";

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  skip: () => !enabled,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
    errors: ["Rate limit exceeded"],
  },
});

export const publicSubmissionRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  skip: () => !enabled,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many submissions. Please wait a few minutes before trying again.",
    errors: ["Rate limit exceeded"],
  },
});
