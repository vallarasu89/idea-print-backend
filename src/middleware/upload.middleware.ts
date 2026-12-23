import multer from "multer";
import { env } from "../config/env";

const maxSizeBytes = env.MAX_UPLOAD_SIZE_MB * 1024 * 1024;

export const uploadArtworkMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: maxSizeBytes,
    files: env.MAX_ATTACHMENTS_PER_REQUEST,
  },
});
