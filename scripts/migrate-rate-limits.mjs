import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";

const require = createRequire(path.join(process.cwd(), "package.json"));
const mysql = require("mysql2/promise");

const MIGRATION_VERSION = "M004";
const MIGRATION_NAME = "rate_limits";

const CREATE_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS rate_limits (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  scope VARCHAR(64) NOT NULL,
  identifier_hash CHAR(64) NOT NULL,
  window_start DATETIME NOT NULL,
  expires_at DATETIME NOT NULL,
  request_count INT UNSIGNED NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_rate_limits_bucket (scope, identifier_hash, window_start),
  KEY idx_rate_limits_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
`.trim();

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env");
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  const out = {};
  for (const l of lines) {
    if (!l || l.startsWith("#") || !l.includes("=")) continue;
    const i = l.indexOf("=");
    out[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
  return out;
}

async function run() {
  const testDbGuard = process.env.TEST_DB_NAME ? String(process.env.TEST_DB_NAME).trim() : "";
  if (testDbGuard && testDbGuard !== "bakat_kita_test") {
    throw new Error(`Unsafe TEST_DB_NAME "${testDbGuard}" for M004.`);
  }
  const dbUrl = testDbGuard
    ? process.env.DATABASE_URL
    : process.env.DATABASE_URL || loadEnv().DATABASE_URL;
  if (!dbUrl) {
    throw new Error("DATABASE_URL is required for M004.");
  }
  const u = new URL(dbUrl);
  const dbName = u.pathname.slice(1);
  if (testDbGuard && dbName !== testDbGuard) {
    throw new Error(`M004 target mismatch: URL db="${dbName}", expected="${testDbGuard}".`);
  }
  const conn = await mysql.createConnection({
    host: u.hostname,
    port: Number(u.port || 3306),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: dbName,
  });

  const startedAtMs = Date.now();
  const checksum = crypto.createHash("sha256").update(CREATE_TABLE_SQL).digest("hex");

  try {
    const [[dbRow]] = await conn.query("SELECT DATABASE() AS db");
    if (dbRow?.db !== dbName || (testDbGuard && dbRow?.db !== testDbGuard)) {
      throw new Error(`M004 SELECT DATABASE() mismatch: got="${dbRow?.db}", expected="${dbName}".`);
    }
    console.log(`[M004] Verified target database: ${dbRow.db}`);
    await conn.execute(
      `INSERT INTO schema_migrations (version, name, checksum, status, started_at)
       VALUES (?, ?, ?, 'RUNNING', UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE
         checksum = VALUES(checksum),
         status = IF(status = 'APPLIED', 'APPLIED', 'RUNNING'),
         error_message = NULL`,
      [MIGRATION_VERSION, MIGRATION_NAME, checksum]
    );

    await conn.execute(CREATE_TABLE_SQL);

    const [cols] = await conn.execute(`SHOW COLUMNS FROM rate_limits`);
    const [idxs] = await conn.execute(`SHOW INDEX FROM rate_limits`);
    const durationMs = Math.max(1, Date.now() - startedAtMs);

    await conn.execute(
      `UPDATE schema_migrations
       SET status = 'APPLIED', finished_at = UTC_TIMESTAMP(), duration_ms = ?, error_message = NULL
       WHERE version = ?`,
      [durationMs, MIGRATION_VERSION]
    );

    console.log(
      JSON.stringify(
        {
          ok: true,
          version: MIGRATION_VERSION,
          name: MIGRATION_NAME,
          columns: cols.map((c) => c.Field),
          indexes: [...new Set(idxs.map((i) => i.Key_name))],
          durationMs,
        },
        null,
        2
      )
    );
  } catch (err) {
    await conn.execute(
      `UPDATE schema_migrations
       SET status = 'FAILED', finished_at = UTC_TIMESTAMP(), error_message = ?
       WHERE version = ?`,
      [String(err?.message || err).slice(0, 500), MIGRATION_VERSION]
    ).catch(() => {});
    console.error("MIGRATION_M004_FAILED:", err);
    process.exitCode = 1;
  } finally {
    await conn.end();
  }
}

run();
