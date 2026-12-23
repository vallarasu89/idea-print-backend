import app from "./app";
import { env } from "./config/env";
import { ensureDbInitialized } from "./config/dbInit";
import { logger } from "./utils/logger";

async function startServer() {
  try {
    await ensureDbInitialized();
    app.listen(env.PORT, () => {
      logger.info(`Idea Print Backend API listening on http://localhost:${env.PORT}`);
    });
  } catch (err) {
    logger.error("Failed to start backend server:", err);
    process.exit(1);
  }
}

startServer();
