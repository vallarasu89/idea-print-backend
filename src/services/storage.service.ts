import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { getStore } from "@netlify/blobs";
import { env } from "../config/env";
import { logger } from "../utils/logger";
import { MediaAsset } from "../models";
import { ensureDbInitialized } from "../config/dbInit";

const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".svg",
  ".eps",
  ".ai",
  ".psd",
  ".tiff",
]);

export interface UploadResult {
  assetId: string;
  originalFilename: string;
  sizeBytes: number;
  mimeType: string;
  extension: string;
}

export class StorageService {
  private uploadDir: string;
  private useBlobs: boolean;

  constructor() {
    this.useBlobs =
      env.STORAGE_PROVIDER === "netlify-blobs" || Boolean(process.env.NETLIFY);
    this.uploadDir = this.useBlobs
      ? "/tmp/.private-uploads"
      : path.resolve(process.cwd(), env.LOCAL_PRIVATE_UPLOAD_DIR);

    if (!this.useBlobs && !fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  validateFile(filename: string, _mimeType: string, sizeBytes: number) {
    const ext = path.extname(filename).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      throw new Error(
        `File format '${ext}' is not supported. Allowed formats: PDF, PNG, JPG, WebP, SVG, EPS, AI, PSD, TIFF`
      );
    }

    const maxSizeBytes = env.MAX_UPLOAD_SIZE_MB * 1024 * 1024;
    if (sizeBytes > maxSizeBytes) {
      throw new Error(`File exceeds maximum size limit of ${env.MAX_UPLOAD_SIZE_MB}MB.`);
    }

    return { ext };
  }

  async saveFile(
    fileBuffer: Buffer,
    originalFilename: string,
    mimeType: string,
    adminId?: string
  ): Promise<UploadResult> {
    await ensureDbInitialized();
    const sizeBytes = fileBuffer.length;
    const { ext } = this.validateFile(originalFilename, mimeType, sizeBytes);

    const objectKey = `${uuidv4()}${ext}`;

    if (this.useBlobs) {
      const store = getStore("artwork-uploads");
      const arrayBuffer = fileBuffer.buffer.slice(
        fileBuffer.byteOffset,
        fileBuffer.byteOffset + fileBuffer.byteLength
      ) as ArrayBuffer;
      await store.set(objectKey, arrayBuffer, {
        metadata: {
          originalFilename: path.basename(originalFilename),
          mimeType: mimeType || "application/octet-stream",
        },
      });
    } else {
      const targetPath = path.join(this.uploadDir, objectKey);
      await fs.promises.writeFile(targetPath, fileBuffer);
    }

    const asset = await MediaAsset.create({
      storage_provider: this.useBlobs ? "s3" : "local",
      object_key: objectKey,
      original_filename: path.basename(originalFilename),
      detected_mime_type: mimeType || "application/octet-stream",
      file_extension: ext,
      size_bytes: sizeBytes,
      upload_status: "completed",
      uploaded_by_admin_id: adminId || null,
    });

    logger.info(`Saved upload '${originalFilename}' as asset ${asset.id} (${sizeBytes} bytes)`);

    return {
      assetId: asset.id,
      originalFilename: asset.original_filename,
      sizeBytes: asset.size_bytes,
      mimeType: asset.detected_mime_type,
      extension: asset.file_extension,
    };
  }

  async getFileBuffer(
    objectKey: string
  ): Promise<{ buffer: Buffer; mimeType: string; filename: string } | null> {
    await ensureDbInitialized();
    const asset = await MediaAsset.findOne({ where: { object_key: objectKey } });
    if (!asset) return null;

    if (this.useBlobs) {
      const store = getStore("artwork-uploads");
      const data = await store.get(asset.object_key, { type: "arrayBuffer" });
      if (!data) return null;
      return {
        buffer: Buffer.from(data),
        mimeType: asset.detected_mime_type,
        filename: asset.original_filename,
      };
    }

    const filePath = path.join(this.uploadDir, asset.object_key);
    if (!fs.existsSync(filePath)) {
      logger.error(`File missing on disk: ${filePath}`);
      return null;
    }

    const buffer = await fs.promises.readFile(filePath);
    return {
      buffer,
      mimeType: asset.detected_mime_type,
      filename: asset.original_filename,
    };
  }

  async deleteFile(assetId: string): Promise<boolean> {
    await ensureDbInitialized();
    const asset = await MediaAsset.findByPk(assetId);
    if (!asset) return false;

    if (this.useBlobs) {
      const store = getStore("artwork-uploads");
      await store.delete(asset.object_key);
    } else {
      const filePath = path.join(this.uploadDir, asset.object_key);
      if (fs.existsSync(filePath)) {
        await fs.promises.unlink(filePath);
      }
    }

    await asset.destroy();
    return true;
  }
}

export const storageService = new StorageService();
