import { sequelize } from "../config/database";
import "../models";
import { logger } from "../utils/logger";

let isInitialized = false;

export async function ensureDbInitialized() {
  if (isInitialized) return;
  try {
    await sequelize.sync({ alter: false });
    isInitialized = true;
    logger.info("Database models synchronized and ready.");
  } catch (err) {
    logger.error("Database synchronization failed:", err);
    throw err;
  }
}
