import mysql from "mysql2/promise";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

export const ALLOWED_TEST_DBS = Object.freeze(["bakat_kita_test"]);
const ACTIVE_PROD_DB = "bakat_kita";

/**
 * Validates TEST_DB_NAME against the strict allowlist without ever falling back to DB_NAME.
 */
export function assertValidTestDbName(overrideName = undefined) {
  const raw = overrideName !== undefined ? overrideName : process.env.TEST_DB_NAME;
  const testDbName = typeof raw === "string" ? raw.trim() : "";

  if (!testDbName) {
    throw new Error(
      "TEST_DB_NAME is required for DB integration tests and must not fall back to DB_NAME."
    );
  }
  if (testDbName === ACTIVE_PROD_DB) {
    throw new Error(`Refusing to run integration tests against active database "${ACTIVE_PROD_DB}".`);
  }
  if (!ALLOWED_TEST_DBS.includes(testDbName)) {
    throw new Error(
      `Database "${testDbName}" is not in ALLOWED_TEST_DBS (${ALLOWED_TEST_DBS.join(", ")}).`
    );
  }
  return testDbName;
}

/**
 * Rewrites only the database path segment of DATABASE_URL to point to testDbName.
 */
export function buildTestDatabaseUrl(baseUrl, testDbName) {
  const validName = assertValidTestDbName(testDbName);
  if (!baseUrl || typeof baseUrl !== "string") {
    const host = process.env.DB_HOST || "127.0.0.1";
    const port = Number(process.env.DB_PORT || 3306);
    const user = encodeURIComponent(process.env.DB_USER || "root");
    const pass = process.env.DB_PASSWORD ? `:${encodeURIComponent(process.env.DB_PASSWORD)}` : "";
    return `mysql://${user}${pass}@${host}:${port}/${validName}`;
  }
  const parsed = new URL(baseUrl);
  parsed.pathname = `/${validName}`;
  return parsed.toString();
}

/**
 * Overrides process.env.DB_NAME and process.env.DATABASE_URL for the test process
 * before any DB client is initialized, guarding against stale global connections.
 */
export function prepareTestDbEnv() {
  const testDbName = assertValidTestDbName();
  if (globalThis.mysqlPool || globalThis.prisma) {
    throw new Error(
      "Global DB client (mysqlPool/prisma) was already initialized before test env isolation."
    );
  }
  const testUrl = buildTestDatabaseUrl(process.env.DATABASE_URL, testDbName);
  process.env.DB_NAME = testDbName;
  process.env.DATABASE_URL = testUrl;
  return { testDbName };
}

/**
 * Creates isolated mysql2 pool + PrismaClient and verifies both point to TEST_DB_NAME
 * via SELECT DATABASE() before allowing any test mutations.
 */
export async function createIsolatedTestClients({ connectionLimit = 6 } = {}) {
  const { testDbName } = prepareTestDbEnv();
  const testUrl = process.env.DATABASE_URL;

  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: testDbName,
    waitForConnections: true,
    connectionLimit,
  });

  const prisma = new PrismaClient({
    datasources: { db: { url: testUrl } },
    log: ["error"],
  });

  try {
    const [mysqlRows] = await pool.execute("SELECT DATABASE() AS db");
    const mysqlDb = mysqlRows?.[0]?.db || null;
    const prismaRows = await prisma.$queryRawUnsafe("SELECT DATABASE() AS db");
    const prismaDb = Array.isArray(prismaRows) ? prismaRows?.[0]?.db || null : null;

    if (
      mysqlDb !== testDbName ||
      prismaDb !== testDbName ||
      mysqlDb === ACTIVE_PROD_DB ||
      prismaDb === ACTIVE_PROD_DB ||
      !ALLOWED_TEST_DBS.includes(mysqlDb)
    ) {
      throw new Error(
        `Dual DB verification failed: mysql2="${mysqlDb}", prisma="${prismaDb}", expected="${testDbName}".`
      );
    }

    return {
      testDbName,
      pool,
      prisma,
      async close() {
        const errors = [];
        await prisma.$disconnect().catch((err) => errors.push(`prisma.$disconnect: ${err.message}`));
        await pool.end().catch((err) => errors.push(`pool.end: ${err.message}`));
        if (errors.length > 0) {
          throw new Error(`Failed closing test DB clients: ${errors.join("; ")}`);
        }
      },
    };
  } catch (err) {
    await prisma.$disconnect().catch(() => {});
    await pool.end().catch(() => {});
    throw err;
  }
}

/**
 * Runs FK-ordered synthetic record cleanup and throws an aggregated error if any step fails.
 */
export async function cleanupSyntheticRecords(pool, steps) {
  const failures = [];
  for (const step of steps) {
    if (!step) continue;
    try {
      await pool.execute(step.sql, step.params || []);
    } catch (err) {
      failures.push(`${step.label || step.sql}: ${err.message}`);
    }
  }
  if (failures.length > 0) {
    throw new Error(`Synthetic cleanup failed: ${failures.join(" | ")}`);
  }
}
