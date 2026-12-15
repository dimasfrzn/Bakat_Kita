import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";

const require = createRequire(path.join(process.cwd(), "package.json"));
const mysql = require("mysql2/promise");

const MIGRATION_VERSION = "M002";
const MIGRATION_NAME = "quiz_attempt_snapshots";

const MIGRATION_SPEC = `
ALTER TABLE program_stage_quiz_attempts
  ADD COLUMN passing_score_snapshot TINYINT UNSIGNED NULL,
  ADD COLUMN evaluation_snapshot_json LONGTEXT NULL;
ALTER TABLE program_quiz_questions
  ADD COLUMN version_no INT UNSIGNED NOT NULL DEFAULT 1,
  ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1;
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
    throw new Error(`Unsafe TEST_DB_NAME "${testDbGuard}" for M002.`);
  }
  const dbUrl = testDbGuard
    ? process.env.DATABASE_URL
    : process.env.DATABASE_URL || loadEnv().DATABASE_URL;
  if (!dbUrl) {
    throw new Error("DATABASE_URL is required for M002.");
  }
  const u = new URL(dbUrl);
  const dbName = u.pathname.slice(1);
  if (testDbGuard && dbName !== testDbGuard) {
    throw new Error(`M002 target mismatch: URL db="${dbName}", expected="${testDbGuard}".`);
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
      throw new Error(`M002 SELECT DATABASE() mismatch: got="${dbRow?.db}", expected="${dbName}".`);
    }
    console.log(`[M002] Verified target database: ${dbRow.db}`);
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

    if (!(await hasColumn(conn, dbName, "program_stage_quiz_attempts", "passing_score_snapshot"))) {
      await conn.execute(
        `ALTER TABLE program_stage_quiz_attempts
         ADD COLUMN passing_score_snapshot TINYINT UNSIGNED NULL AFTER passed`
      );
      addedColumns.push("program_stage_quiz_attempts.passing_score_snapshot");
    }

    if (!(await hasColumn(conn, dbName, "program_stage_quiz_attempts", "evaluation_snapshot_json"))) {
      await conn.execute(
        `ALTER TABLE program_stage_quiz_attempts
         ADD COLUMN evaluation_snapshot_json LONGTEXT NULL AFTER answers_json`
      );
      addedColumns.push("program_stage_quiz_attempts.evaluation_snapshot_json");
    }

    if (!(await hasColumn(conn, dbName, "program_quiz_questions", "version_no"))) {
      await conn.execute(
        `ALTER TABLE program_quiz_questions
         ADD COLUMN version_no INT UNSIGNED NOT NULL DEFAULT 1 AFTER explanation`
      );
      addedColumns.push("program_quiz_questions.version_no");
    }

    if (!(await hasColumn(conn, dbName, "program_quiz_questions", "is_active"))) {
      await conn.execute(
        `ALTER TABLE program_quiz_questions
         ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1 AFTER version_no`
      );
      addedColumns.push("program_quiz_questions.is_active");
    }

    const [[attemptStats]] = await conn.execute(
      `SELECT COUNT(*) AS total_attempts,
              SUM(CASE WHEN evaluation_snapshot_json IS NULL THEN 1 ELSE 0 END) AS legacy_attempts
       FROM program_stage_quiz_attempts`
    );
    const [[questionStats]] = await conn.execute(
      `SELECT COUNT(*) AS total_questions FROM program_quiz_questions`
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
          totalAttempts: Number(attemptStats?.total_attempts || 0),
          legacyAttemptsPreserved: Number(attemptStats?.legacy_attempts || 0),
          totalQuestions: Number(questionStats?.total_questions || 0),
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
    console.error("MIGRATION_M002_FAILED:", err);
    process.exitCode = 1;
  } finally {
    await conn.end();
  }
}

run();
