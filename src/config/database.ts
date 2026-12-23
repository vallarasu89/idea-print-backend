import fs from "fs";
import path from "path";
import { Sequelize, Options } from "sequelize";
import sqlite3 from "sqlite3";
import pg from "pg";
import { env } from "./env";
import { logger } from "../utils/logger";

let sequelizeInstance: Sequelize | null = null;

export function getSequelize(): Sequelize {
  if (sequelizeInstance) {
    return sequelizeInstance;
  }

  const isPostgres =
    env.DATABASE_DIALECT === "postgres" || env.DATABASE_URL.startsWith("postgres");

  const options: Options = {
    logging: (msg: string) => {
      if (env.LOG_LEVEL === "debug") {
        logger.debug(msg);
      }
    },
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true,
    },
  };

  if (isPostgres) {
    options.dialect = "postgres";
    options.dialectModule = pg;
    if (env.DATABASE_SSL === "true") {
      options.dialectOptions = {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      };
    }
    sequelizeInstance = new Sequelize(env.DATABASE_URL, options);
  } else {
    options.dialect = "sqlite";
    options.dialectModule = sqlite3;
    const isServerless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
    if (isServerless) {
      const tmpDb = "/tmp/database.sqlite";
      if (!fs.existsSync(tmpDb)) {
        const bundledDb = path.resolve(process.cwd(), "database.sqlite");
        if (fs.existsSync(bundledDb)) {
          fs.copyFileSync(bundledDb, tmpDb);
        }
      }
      options.storage = tmpDb;
    } else {
      const rawStorage = env.DATABASE_URL.replace("sqlite:", "") || "../database.sqlite";
      options.storage = path.resolve(process.cwd(), rawStorage);
    }
    sequelizeInstance = new Sequelize(options);
  }

  return sequelizeInstance;
}

export const sequelize = getSequelize();

export async function testConnection(): Promise<boolean> {
  try {
    await sequelize.authenticate();
    logger.info(`Database connected successfully using ${sequelize.getDialect()} dialect.`);
    return true;
  } catch (err) {
    logger.error("Unable to connect to the database:", err);
    return false;
  }
}
