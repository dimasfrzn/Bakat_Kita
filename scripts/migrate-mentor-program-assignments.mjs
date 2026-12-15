import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";

const require = createRequire(path.join(process.cwd(), "package.json"));
const mysql = require("mysql2/promise");

const MIGRATION_VERSION = "M001";
const MIGRATION_NAME = "mentor_program_assignments";

const CREATE_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS mentor_program_assignments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  mentor_user_id BIGINT UNSIGNED NOT NULL,
  program_id BIGINT UNSIGNED NOT NULL,
  assigned_by BIGINT UNSIGNED NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  assigned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_activated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_mpa_mentor_program (mentor_user_id, program_id),
  KEY idx_mpa_mentor_active (mentor_user_id, is_active, program_id),
  KEY idx_mpa_program_active (program_id, is_active, mentor_user_id),
  CONSTRAINT fk_mpa_mentor FOREIGN KEY (mentor_user_id) REFERENCES users(id) ON DELETE RESTRICT,
  CONSTRAINT fk_mpa_program FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE RESTRICT,
  CONSTRAINT fk_mpa_assigned_by FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL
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
    throw new Error(`Unsafe TEST_DB_NAME "${testDbGuard}" for M001.`);
  }
  const dbUrl = testDbGuard
    ? process.env.DATABASE_URL
    : process.env.DATABASE_URL || loadEnv().DATABASE_URL;
  if (!dbUrl) {
    throw new Error("DATABASE_URL is required for M001.");
  }
  const u = new URL(dbUrl);
  const dbName = u.pathname.slice(1);
  if (testDbGuard && dbName !== testDbGuard) {
    throw new Error(`M001 target mismatch: URL db="${dbName}", expected="${testDbGuard}".`);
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
      throw new Error(`M001 SELECT DATABASE() mismatch: got="${dbRow?.db}", expected="${dbName}".`);
    }
    console.log(`[M001] Verified target database: ${dbRow.db}`);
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

    const [[mentorCountRow]] = await conn.execute(
      `SELECT COUNT(*) AS cnt
       FROM users u
       JOIN mentor_profiles mp ON mp.user_id = u.id
       WHERE u.role = 'MENTOR'
         AND u.status = 'ACTIVE'
         AND u.deleted_at IS NULL
         AND mp.verification_status = 'VERIFIED'`
    );
    const [[programCountRow]] = await conn.execute(
      `SELECT COUNT(*) AS cnt FROM programs WHERE is_active = 1`
    );

    // Idempotent backfill: INSERT IGNORE preserves any revoked (is_active=0) rows on re-runs
    const [backfillRes] = await conn.execute(
      `INSERT IGNORE INTO mentor_program_assignments
         (mentor_user_id, program_id, assigned_by, is_active, assigned_at, last_activated_at)
       SELECT u.id, p.id, NULL, 1, UTC_TIMESTAMP(), UTC_TIMESTAMP()
       FROM users u
       JOIN mentor_profiles mp ON mp.user_id = u.id
       JOIN programs p ON p.is_active = 1
       WHERE u.role = 'MENTOR'
         AND u.status = 'ACTIVE'
         AND u.deleted_at IS NULL
         AND mp.verification_status = 'VERIFIED'`
    );

    const durationMs = Math.max(1, Date.now() - startedAtMs);
    await conn.execute(
      `UPDATE schema_migrations
       SET status = 'APPLIED', finished_at = UTC_TIMESTAMP(), duration_ms = ?, error_message = NULL
       WHERE version = ?`,
      [durationMs, MIGRATION_VERSION]
    );

    const summary = {
      version: MIGRATION_VERSION,
      name: MIGRATION_NAME,
      mentorCount: Number(mentorCountRow?.cnt || 0),
      programCount: Number(programCountRow?.cnt || 0),
      insertedCount: Number(backfillRes?.affectedRows || 0),
      executedAt: new Date().toISOString(),
    };
    console.log("MIGRATION_RESULT =>", JSON.stringify(summary));
  } catch (err) {
    await conn
      .execute(
        `UPDATE schema_migrations SET status = 'FAILED', finished_at = UTC_TIMESTAMP(), error_message = ? WHERE version = ?`,
        [String(err?.message || err).slice(0, 1000), MIGRATION_VERSION]
      )
      .catch(() => {});
    throw err;
  } finally {
    await conn.end();
  }
}

run().catch((err) => {
  console.error("MIGRATION_FAILED:", err);
  process.exit(1);
});
