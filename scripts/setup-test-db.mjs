import { spawnSync } from "node:child_process";
import path from "node:path";
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import {
  ALLOWED_TEST_DBS,
  assertValidTestDbName,
  buildTestDatabaseUrl,
} from "../tests/helpers/test-db.js";

dotenv.config({ quiet: true });

const MIGRATION_SCRIPTS = [
  "scripts/migrate-bakat-kita.mjs",
  "scripts/migrate-phase3-career-ecosystem.mjs",
  "scripts/migrate-career-ai-generator.mjs",
  "scripts/migrate-program-submissions.mjs",
  "scripts/migrate-mentor-program-assignments.mjs",
  "scripts/migrate-rate-limits.mjs",
  "scripts/migrate-cv-review-schema.mjs",
  "scripts/migrate-and-seed-subscriptions.mjs",
  // Tables created lazily by the application must exist BEFORE the snapshot migrations that ALTER them.
  "scripts/setup-test-lazy-schema.mjs",
  "scripts/migrate-quiz-attempt-snapshots.mjs",
  "scripts/migrate-project-title-snapshot.mjs",
  "scripts/migrate-mentoring.mjs",
];

function runStep(command, args, env, label) {
  const isWin = process.platform === "win32";
  const res = spawnSync(command, args, {
    cwd: process.cwd(),
    env,
    stdio: "inherit",
    shell: (isWin && command.endsWith(".cmd")) || (isWin && command === "npx"),
  });
  if (res.status !== 0) {
    throw new Error(`${label} failed with exit code ${res.status ?? "unknown"}`);
  }
}

async function main() {
  const testDbName = assertValidTestDbName();
  if (!ALLOWED_TEST_DBS.includes(testDbName) || testDbName === "bakat_kita") {
    throw new Error(`Unsafe target database "${testDbName}"`);
  }

  const testUrl = buildTestDatabaseUrl(process.env.DATABASE_URL, testDbName);
  const childEnv = {
    ...process.env,
    DB_NAME: testDbName,
    DATABASE_URL: testUrl,
    TEST_DB_NAME: testDbName,
  };

  // 1-3. Validate & create database if missing (never DROP DATABASE, never TRUNCATE)
  const adminConn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  try {
    await adminConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${testDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await adminConn.query(`USE \`${testDbName}\``);
    const [rows] = await adminConn.query("SELECT DATABASE() AS db");
    if (rows?.[0]?.db !== testDbName) {
      throw new Error(`Target verification failed: got "${rows?.[0]?.db}"`);
    }
    const [tableRows] = await adminConn.query(
      `SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ?`,
      [testDbName]
    );
    const existingTables = Number(tableRows?.[0]?.cnt ?? 0);
    console.log(`[setup-test-db] Verified target database: ${testDbName} (${existingTables} existing tables)`);
    if (existingTables === 0) {
      runStep("npx", ["prisma", "db", "push", "--skip-generate"], childEnv, "prisma db push");
    }
  } finally {
    await adminConn.end();
  }

  // 4-7. Run migrations & deterministic seeds against verified test DB
  for (const scriptRel of MIGRATION_SCRIPTS) {
    const absPath = path.join(process.cwd(), scriptRel);
    console.log(`[setup-test-db] Running ${scriptRel}...`);
    runStep(process.execPath, [absPath], childEnv, scriptRel);
  }

  // 8. Verify required tables and minimum seeds for integration tests
  const verifyConn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: testDbName,
  });
  try {
    const [[dbRow]] = await verifyConn.query("SELECT DATABASE() AS db");
    if (dbRow?.db !== testDbName) {
      throw new Error(`Post-setup verification mismatch: "${dbRow?.db}"`);
    }
    const [tables] = await verifyConn.query(
      `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ?`,
      [testDbName]
    );
    const tableSet = new Set(tables.map((t) => t.TABLE_NAME));
    for (const reqTable of [
      "users",
      "programs",
      "program_orders",
      "program_payments",
      "subscription_plans",
      "subscription_orders",
      "cv_review_plans",
      "cv_review_orders",
      "cv_review_subscriptions",
      "cv_reviews",
      "password_reset_tokens",
      "mentor_program_assignments",
      "rate_limits",
      "mentoring_categories",
      "mentoring_bookings",
      "mentoring_payout_batches",
    ]) {
      if (!tableSet.has(reqTable)) {
        throw new Error(`Required table "${reqTable}" missing in ${testDbName}`);
      }
    }
    const [[starter]] = await verifyConn.query(`SELECT id FROM cv_review_plans WHERE slug = 'starter' LIMIT 1`);
    let [[activeProg]] = await verifyConn.query(`SELECT id FROM programs WHERE is_active = 1 LIMIT 1`);
    if (!activeProg?.id) {
      await verifyConn.execute(
        `INSERT IGNORE INTO programs
           (slug, title, description, category, category_label, price_idr, currency, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          "test-program-starter",
          "Test Program Starter",
          "Minimal deterministic reference program for integration tests.",
          "WEB_DEV",
          "Web Development",
          100000,
          "IDR",
        ]
      );
      [[activeProg]] = await verifyConn.query(`SELECT id FROM programs WHERE is_active = 1 LIMIT 1`);
    }
    const [[subPlan]] = await verifyConn.query(`SELECT id FROM subscription_plans LIMIT 1`);
    if (!starter?.id || !activeProg?.id || !subPlan?.id) {
      throw new Error("Required minimum seed data (starter CV plan / active program / subscription plan) missing.");
    }
    console.log(`[setup-test-db] Schema & minimum seeds verified on ${testDbName} (${tableSet.size} tables).`);
  } finally {
    await verifyConn.end();
  }
}

main().catch((err) => {
  console.error("[setup-test-db] FAILED:", err.message);
  process.exit(1);
});
