import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";

const require = createRequire(path.join(process.cwd(), "package.json"));
const mysql = require("mysql2/promise");

const MIGRATION_VERSION = "M003";
const MIGRATION_NAME = "project_title_snapshot";

const MIGRATION_SPEC = `
ALTER TABLE program_project_submissions
  ADD COLUMN project_title_snapshot VARCHAR(180) NULL AFTER project_id;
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

async function hasColumn(conn, dbName, tableName, columnName) {
  const [[row]] = await conn.execute(
    `SELECT COUNT(*) AS cnt
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [dbName, tableName, columnName]
  );
  return Number(row?.cnt || 0) > 0;
}

async function run() {
  const testDbGuard = process.env.TEST_DB_NAME ? String(process.env.TEST_DB_NAME).trim() : "";
  if (testDbGuard && testDbGuard !== "bakat_kita_test") {
    throw new Error(`Unsafe TEST_DB_NAME "${testDbGuard}" for M003.`);
  }
  const dbUrl = testDbGuard
    ? process.env.DATABASE_URL
    : process.env.DATABASE_URL || loadEnv().DATABASE_URL;
  if (!dbUrl) {
    throw new Error("DATABASE_URL is required for M003.");
  }
  const u = new URL(dbUrl);
  const dbName = u.pathname.slice(1);
  if (testDbGuard && dbName !== testDbGuard) {
    throw new Error(`M003 target mismatch: URL db="${dbName}", expected="${testDbGuard}".`);
  }
  const conn = await mysql.createConnection({
    host: u.hostname,
    port: Number(u.port || 3306),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: dbName,
  });

  const startedAtMs = Date.now();
  const checksum = crypto.createHash("sha256").update(MIGRATION_SPEC).digest("hex");

  try {
    const [[dbRow]] = await conn.query("SELECT DATABASE() AS db");
    if (dbRow?.db !== dbName || (testDbGuard && dbRow?.db !== testDbGuard)) {
      throw new Error(`M003 SELECT DATABASE() mismatch: got="${dbRow?.db}", expected="${dbName}".`);
    }
    console.log(`[M003] Verified target database: ${dbRow.db}`);
    await conn.execute(
      `INSERT INTO schema_migrations (version, name, checksum, status, started_at)
       VALUES (?, ?, ?, 'RUNNING', UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE
         checksum = VALUES(checksum),
         status = IF(status = 'APPLIED', 'APPLIED', 'RUNNING'),
         error_message = NULL`,
      [MIGRATION_VERSION, MIGRATION_NAME, checksum]
    );

    const addedColumns = [];

    if (!(await hasColumn(conn, dbName, "program_project_submissions", "project_title_snapshot"))) {
      await conn.execute(
        `ALTER TABLE program_project_submissions
         ADD COLUMN project_title_snapshot VARCHAR(180) NULL AFTER project_id`
      );
      addedColumns.push("program_project_submissions.project_title_snapshot");
    }

    const [[subStats]] = await conn.execute(
      `SELECT COUNT(*) AS total_submissions,
              SUM(CASE WHEN project_title_snapshot IS NULL THEN 1 ELSE 0 END) AS legacy_submissions
       FROM program_project_submissions`
    );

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
          addedColumns,
          totalSubmissions: Number(subStats?.total_submissions || 0),
          legacySubmissionsPreserved: Number(subStats?.legacy_submissions || 0),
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
    console.error("MIGRATION_M003_FAILED:", err);
    process.exitCode = 1;
  } finally {
    await conn.end();
  }
}

run();
