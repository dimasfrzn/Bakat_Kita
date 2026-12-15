import { register } from "node:module";
import crypto from "node:crypto";
import { assertValidTestDbName, prepareTestDbEnv } from "./test-db.js";

/**
 * Boots the REAL application services against the isolated test database.
 *
 * Order matters:
 *  1. Validate TEST_DB_NAME against the strict allowlist (throws before any connection).
 *  2. Override DB_NAME / DATABASE_URL before any app module creates a pool.
 *  3. Register resolve hooks ("@/" alias, "server-only" neutraliser).
 *  4. Import the app pool and verify SELECT DATABASE() === TEST_DB_NAME.
 */
let booted = null;

export async function bootServiceRuntime() {
  if (booted) return booted;
  assertValidTestDbName();
  const { testDbName } = prepareTestDbEnv();

  register(new URL("./service-loader-hooks.mjs", import.meta.url));

  const connModule = await import("@/lib/db/connection");
  const pool = connModule.default;

  const [rows] = await pool.query("SELECT DATABASE() AS db");
  const actual = rows?.[0]?.db;
  if (actual !== testDbName) {
    await pool.end().catch(() => {});
    throw new Error(`Service pool points to "${actual}" instead of "${testDbName}". Aborting.`);
  }

  booted = {
    testDbName,
    pool,
    loadService: (spec) => import(spec),
    async verifyTarget() {
      const [r] = await pool.query("SELECT DATABASE() AS db");
      if (r?.[0]?.db !== testDbName) {
        throw new Error(`Target database drifted to "${r?.[0]?.db}".`);
      }
      return r[0].db;
    },
    async close() {
      await pool.end();
      booted = null;
    },
  };
  return booted;
}

export function uniqueTag() {
  return crypto.randomBytes(5).toString("hex");
}

/**
 * Tracks synthetic rows so cleanup runs in reverse (child -> parent) order and
 * reports every failure instead of hiding it.
 */
export function createCleanupRegistry(pool) {
  const steps = [];
  return {
    add(label, sql, params = []) {
      steps.push({ label, sql, params });
    },
    async run() {
      const failures = [];
      for (const step of steps.reverse()) {
        try {
          await pool.execute(step.sql, step.params);
        } catch (err) {
          failures.push(`${step.label}: ${err.message}`);
        }
      }
      steps.length = 0;
      if (failures.length > 0) {
        throw new Error(`Synthetic cleanup failed -> ${failures.join(" | ")}`);
      }
    },
  };
}
