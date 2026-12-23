import dotenv from "dotenv";
import path from "path";
import { z } from "zod";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(5000),
  APP_URL: z.string().default("http://localhost:5173"),
  CORS_ORIGIN: z.string().default("http://localhost:5173,http://localhost:5174,http://localhost:3000"),
  DATABASE_URL: z.string().default("sqlite:../database.sqlite"),
  DATABASE_DIALECT: z.enum(["postgres", "sqlite"]).default("sqlite"),
  DATABASE_SSL: z.enum(["true", "false"]).default("false"),
  SESSION_SECRET: z.string().min(16).default("idea-print-super-secret-session-key-fallback"),
  SESSION_MAX_AGE_SECONDS: z.coerce.number().default(28800),
  STORAGE_PROVIDER: z.enum(["local", "s3", "netlify-blobs"]).default("local"),
  LOCAL_PRIVATE_UPLOAD_DIR: z.string().default("../.private-uploads"),
  MAX_UPLOAD_SIZE_MB: z.coerce.number().default(20),
  MAX_ATTACHMENTS_PER_REQUEST: z.coerce.number().default(5),
  EMAIL_PROVIDER: z.enum(["mock", "smtp"]).default("mock"),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  EMAIL_FROM: z.string().default("Idea Print <quotes@ideaprint.com.au>"),
  ADMIN_NOTIFICATION_EMAIL: z.string().default("admin@ideaprint.com.au"),
  RATE_LIMIT_ENABLED: z.enum(["true", "false"]).default("true"),
  LOG_LEVEL: z.string().default("info"),
});

export type Env = z.infer<typeof envSchema>;

let parsedEnv: Env;

try {
  parsedEnv = envSchema.parse(process.env);
} catch (err) {
  console.warn("Failed to parse some environment variables, using defaults:", err);
  parsedEnv = envSchema.parse({});
}

export const env = parsedEnv;
