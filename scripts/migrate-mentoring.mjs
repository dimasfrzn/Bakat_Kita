import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";

const require = createRequire(path.join(process.cwd(), "package.json"));
const mysql = require("mysql2/promise");

const MIGRATION_VERSION = "M007";
const MIGRATION_NAME = "mentoring_ecosystem";

const TABLE_DDLS = [
  [
    "mentoring_categories",
    `CREATE TABLE IF NOT EXISTS mentoring_categories (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(120) NOT NULL,
      description TEXT NULL,
      duration_minutes SMALLINT UNSIGNED NOT NULL DEFAULT 60,
      price_idr INT UNSIGNED NOT NULL,
      mentor_fee_idr INT UNSIGNED NOT NULL,
      platform_fee_idr INT UNSIGNED NOT NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
  [
    "mentor_mentoring_settings",
    `CREATE TABLE IF NOT EXISTS mentor_mentoring_settings (
      mentor_user_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
      is_mentoring_enabled TINYINT(1) NOT NULL DEFAULT 0,
      max_sessions_per_day TINYINT UNSIGNED NOT NULL DEFAULT 4,
      timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Jakarta',
      accepted_categories_json JSON NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_mms_mentor FOREIGN KEY (mentor_user_id) REFERENCES mentor_profiles(user_id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
  [
    "mentor_weekly_availability",
    `CREATE TABLE IF NOT EXISTS mentor_weekly_availability (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      mentor_user_id BIGINT UNSIGNED NOT NULL,
      day_of_week TINYINT UNSIGNED NOT NULL,
      start_time_wib TIME NOT NULL,
      end_time_wib TIME NOT NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      KEY idx_mwa_mentor_day (mentor_user_id, day_of_week, is_active),
      CONSTRAINT fk_mwa_mentor FOREIGN KEY (mentor_user_id) REFERENCES mentor_profiles(user_id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
  [
    "mentor_availability_overrides",
    `CREATE TABLE IF NOT EXISTS mentor_availability_overrides (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      mentor_user_id BIGINT UNSIGNED NOT NULL,
      override_date_wib DATE NOT NULL,
      override_mode ENUM('CLOSED','CUSTOM_WINDOWS') NOT NULL,
      reason VARCHAR(255) NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uq_mentor_override_date (mentor_user_id, override_date_wib),
      CONSTRAINT fk_mao_mentor FOREIGN KEY (mentor_user_id) REFERENCES mentor_profiles(user_id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
  [
    "mentor_availability_override_windows",
    `CREATE TABLE IF NOT EXISTS mentor_availability_override_windows (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      override_id BIGINT UNSIGNED NOT NULL,
      start_time_wib TIME NOT NULL,
      end_time_wib TIME NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      KEY idx_maow_override (override_id),
      CONSTRAINT fk_maow_override FOREIGN KEY (override_id) REFERENCES mentor_availability_overrides(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
  [
    "mentoring_orders",
    `CREATE TABLE IF NOT EXISTS mentoring_orders (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      trx_code VARCHAR(64) NOT NULL UNIQUE,
      user_id BIGINT UNSIGNED NOT NULL,
      category_id BIGINT UNSIGNED NOT NULL,
      mentor_user_id BIGINT UNSIGNED NOT NULL,
      amount_idr INT UNSIGNED NOT NULL,
      payment_method VARCHAR(32) NOT NULL,
      bank_code VARCHAR(32) NOT NULL,
      gateway_trx_id VARCHAR(100) NULL,
      status ENUM('PENDING','PAID','EXPIRED','FAILED','CANCELLED') NOT NULL DEFAULT 'PENDING',
      expires_at DATETIME NOT NULL,
      paid_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      KEY idx_mo_user_status (user_id, status),
      KEY idx_mo_expires (status, expires_at),
      CONSTRAINT fk_mo_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mo_category FOREIGN KEY (category_id) REFERENCES mentoring_categories(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mo_mentor FOREIGN KEY (mentor_user_id) REFERENCES mentor_profiles(user_id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
  [
    "mentoring_payments",
    `CREATE TABLE IF NOT EXISTS mentoring_payments (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      order_id BIGINT UNSIGNED NOT NULL,
      trx_code VARCHAR(64) NOT NULL,
      payment_method VARCHAR(32) NOT NULL,
      bank_code VARCHAR(32) NOT NULL,
      gateway_trx_id VARCHAR(100) NULL,
      amount_idr INT UNSIGNED NOT NULL,
      status ENUM('PENDING','PAID','EXPIRED','FAILED','CANCELLED') NOT NULL DEFAULT 'PENDING',
      instruction_json JSON NULL,
      paid_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uq_mentoring_payment_order (order_id),
      KEY idx_mp_trx_code (trx_code),
      CONSTRAINT fk_mp_order FOREIGN KEY (order_id) REFERENCES mentoring_orders(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
  [
    "mentoring_bookings",
    `CREATE TABLE IF NOT EXISTS mentoring_bookings (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      booking_code VARCHAR(64) NOT NULL UNIQUE,
      order_id BIGINT UNSIGNED NOT NULL UNIQUE,
      category_id BIGINT UNSIGNED NOT NULL,
      user_id BIGINT UNSIGNED NOT NULL,
      mentor_user_id BIGINT UNSIGNED NOT NULL,
      scheduled_start_utc DATETIME NOT NULL,
      scheduled_end_utc DATETIME NOT NULL,
      price_idr INT UNSIGNED NOT NULL,
      mentor_fee_idr INT UNSIGNED NOT NULL,
      platform_fee_idr INT UNSIGNED NOT NULL,
      topic_summary VARCHAR(500) NULL,
      context_type ENUM('NONE','LMS_PROJECT','CAREER_DISCOVERY','CV_REVIEW') NOT NULL DEFAULT 'NONE',
      context_snapshot_json JSON NULL,
      meeting_url VARCHAR(500) NULL,
      meeting_url_set_at DATETIME NULL,
      mentor_checked_in_at DATETIME NULL,
      session_started_at DATETIME NULL,
      session_completed_at DATETIME NULL,
      booking_status ENUM('PENDING_PAYMENT','CONFIRMED','IN_SESSION','COMPLETED','CANCELLED_BY_USER','CANCELLED_BY_ADMIN','PAYMENT_FAILED','EXPIRED_UNPAID','NO_SHOW_USER','NO_SHOW_MENTOR','NO_SHOW_BOTH','DISPUTED') NOT NULL DEFAULT 'PENDING_PAYMENT',
      refund_status ENUM('NONE','REQUESTED','PROCESSED','REJECTED') NOT NULL DEFAULT 'NONE',
      refund_reference VARCHAR(120) NULL,
      refund_notes TEXT NULL,
      refund_processed_by_admin_id BIGINT UNSIGNED NULL,
      refund_processed_at DATETIME NULL,
      payout_status ENUM('NOT_ELIGIBLE','PENDING_VERIFICATION','ELIGIBLE','IN_BATCH','PAID','VOIDED') NOT NULL DEFAULT 'NOT_ELIGIBLE',
      payout_eligible_at DATETIME NULL,
      cancel_reason VARCHAR(500) NULL,
      cancelled_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      KEY idx_mb_mentor_slot (mentor_user_id, scheduled_start_utc, scheduled_end_utc, booking_status),
      KEY idx_mb_user_status (user_id, booking_status),
      KEY idx_mb_payout_status (payout_status, payout_eligible_at),
      CONSTRAINT fk_mb_order FOREIGN KEY (order_id) REFERENCES mentoring_orders(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mb_category FOREIGN KEY (category_id) REFERENCES mentoring_categories(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mb_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mb_mentor FOREIGN KEY (mentor_user_id) REFERENCES mentor_profiles(user_id) ON DELETE RESTRICT,
      CONSTRAINT fk_mb_refund_admin FOREIGN KEY (refund_processed_by_admin_id) REFERENCES users(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
  [
    "mentoring_unavailable_reports",
    `CREATE TABLE IF NOT EXISTS mentoring_unavailable_reports (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      booking_id BIGINT UNSIGNED NOT NULL,
      mentor_user_id BIGINT UNSIGNED NOT NULL,
      reason TEXT NOT NULL,
      status ENUM('PENDING_ADMIN','RESOLVED_CANCELLED','RESOLVED_RESCHEDULED','DISMISSED') NOT NULL DEFAULT 'PENDING_ADMIN',
      resolved_by_admin_id BIGINT UNSIGNED NULL,
      resolution_notes TEXT NULL,
      reported_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      resolved_at DATETIME NULL,
      KEY idx_mur_booking (booking_id, status),
      CONSTRAINT fk_mur_booking FOREIGN KEY (booking_id) REFERENCES mentoring_bookings(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mur_mentor FOREIGN KEY (mentor_user_id) REFERENCES mentor_profiles(user_id) ON DELETE RESTRICT,
      CONSTRAINT fk_mur_admin FOREIGN KEY (resolved_by_admin_id) REFERENCES users(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
  [
    "mentoring_session_notes",
    `CREATE TABLE IF NOT EXISTS mentoring_session_notes (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      booking_id BIGINT UNSIGNED NOT NULL UNIQUE,
      mentor_user_id BIGINT UNSIGNED NOT NULL,
      session_summary TEXT NOT NULL,
      action_items_json JSON NULL,
      mentor_private_note TEXT NULL,
      published_to_user_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_msn_booking FOREIGN KEY (booking_id) REFERENCES mentoring_bookings(id) ON DELETE RESTRICT,
      CONSTRAINT fk_msn_mentor FOREIGN KEY (mentor_user_id) REFERENCES mentor_profiles(user_id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
  [
    "mentoring_disputes",
    `CREATE TABLE IF NOT EXISTS mentoring_disputes (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      booking_id BIGINT UNSIGNED NOT NULL,
      opened_by_user_id BIGINT UNSIGNED NOT NULL,
      opened_by_role ENUM('USER','MENTOR') NOT NULL,
      reason_code VARCHAR(64) NOT NULL,
      description TEXT NOT NULL,
      previous_booking_status VARCHAR(32) NOT NULL,
      previous_payout_status VARCHAR(32) NOT NULL,
      status ENUM('OPEN','RESOLVED_REFUND_FULL','RESOLVED_PAYOUT_ELIGIBLE','RESOLVED_NO_PAYOUT_NO_REFUND') NOT NULL DEFAULT 'OPEN',
      resolution_notes TEXT NULL,
      resolved_by_admin_id BIGINT UNSIGNED NULL,
      opened_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      resolved_at DATETIME NULL,
      KEY idx_md_booking_status (booking_id, status),
      CONSTRAINT fk_md_booking FOREIGN KEY (booking_id) REFERENCES mentoring_bookings(id) ON DELETE RESTRICT,
      CONSTRAINT fk_md_opener FOREIGN KEY (opened_by_user_id) REFERENCES users(id) ON DELETE RESTRICT,
      CONSTRAINT fk_md_resolver FOREIGN KEY (resolved_by_admin_id) REFERENCES users(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
  [
    "mentoring_late_payments",
    `CREATE TABLE IF NOT EXISTS mentoring_late_payments (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      order_id BIGINT UNSIGNED NOT NULL,
      booking_id BIGINT UNSIGNED NOT NULL,
      gateway_trx_id VARCHAR(100) NOT NULL,
      payment_method VARCHAR(32) NOT NULL,
      bank_code VARCHAR(32) NOT NULL,
      amount_idr INT UNSIGNED NOT NULL,
      raw_payload_json JSON NULL,
      received_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      resolution_status ENUM('PENDING_ADMIN_REVIEW','REFUNDED_MANUAL','RESOLVED_MANUAL') NOT NULL DEFAULT 'PENDING_ADMIN_REVIEW',
      resolved_by_admin_id BIGINT UNSIGNED NULL,
      resolution_notes TEXT NULL,
      resolved_at DATETIME NULL,
      UNIQUE KEY uq_late_payment_trx (order_id, gateway_trx_id),
      KEY idx_mlp_status (resolution_status),
      CONSTRAINT fk_mlp_order FOREIGN KEY (order_id) REFERENCES mentoring_orders(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mlp_booking FOREIGN KEY (booking_id) REFERENCES mentoring_bookings(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mlp_admin FOREIGN KEY (resolved_by_admin_id) REFERENCES users(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
  [
    "mentoring_payout_batches",
    `CREATE TABLE IF NOT EXISTS mentoring_payout_batches (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      batch_code VARCHAR(40) NOT NULL UNIQUE,
      mentor_user_id BIGINT UNSIGNED NOT NULL,
      gross_amount_idr INT UNSIGNED NOT NULL,
      adjustment_amount_idr INT UNSIGNED NOT NULL DEFAULT 0,
      net_amount_idr INT UNSIGNED NOT NULL,
      items_count INT UNSIGNED NOT NULL,
      status ENUM('DRAFT','PAID','CANCELLED') NOT NULL DEFAULT 'DRAFT',
      transfer_reference VARCHAR(120) NULL,
      payment_channel_note VARCHAR(120) NULL,
      notes TEXT NULL,
      cancel_reason VARCHAR(500) NULL,
      created_by_admin_id BIGINT UNSIGNED NOT NULL,
      paid_by_admin_id BIGINT UNSIGNED NULL,
      cancelled_by_admin_id BIGINT UNSIGNED NULL,
      paid_at DATETIME NULL,
      cancelled_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      KEY idx_mpb_mentor_status (mentor_user_id, status),
      CONSTRAINT fk_mpb_mentor FOREIGN KEY (mentor_user_id) REFERENCES mentor_profiles(user_id) ON DELETE RESTRICT,
      CONSTRAINT fk_mpb_creator FOREIGN KEY (created_by_admin_id) REFERENCES users(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mpb_payer FOREIGN KEY (paid_by_admin_id) REFERENCES users(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mpb_canceller FOREIGN KEY (cancelled_by_admin_id) REFERENCES users(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
  [
    "mentoring_payout_items",
    `CREATE TABLE IF NOT EXISTS mentoring_payout_items (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      batch_id BIGINT UNSIGNED NOT NULL,
      booking_id BIGINT UNSIGNED NOT NULL,
      mentor_fee_idr INT UNSIGNED NOT NULL,
      item_status ENUM('ACTIVE','CANCELLED') NOT NULL DEFAULT 'ACTIVE',
      active_booking_id BIGINT UNSIGNED GENERATED ALWAYS AS (CASE WHEN item_status = 'ACTIVE' THEN booking_id ELSE NULL END) STORED,
      cancelled_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_active_payout_item_booking (active_booking_id),
      KEY idx_mpi_batch (batch_id, item_status),
      CONSTRAINT fk_mpi_batch FOREIGN KEY (batch_id) REFERENCES mentoring_payout_batches(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mpi_booking FOREIGN KEY (booking_id) REFERENCES mentoring_bookings(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
  [
    "mentoring_payout_adjustments",
    `CREATE TABLE IF NOT EXISTS mentoring_payout_adjustments (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      mentor_user_id BIGINT UNSIGNED NOT NULL,
      booking_id BIGINT UNSIGNED NOT NULL,
      dispute_id BIGINT UNSIGNED NULL,
      adjustment_type ENUM('CLAWBACK') NOT NULL DEFAULT 'CLAWBACK',
      amount_idr INT UNSIGNED NOT NULL,
      status ENUM('OPEN','APPLIED_TO_BATCH','SETTLED_OFFLINE','CANCELLED') NOT NULL DEFAULT 'OPEN',
      applied_batch_id BIGINT UNSIGNED NULL,
      settlement_reference VARCHAR(120) NULL,
      settlement_notes TEXT NULL,
      created_by_admin_id BIGINT UNSIGNED NOT NULL,
      settled_by_admin_id BIGINT UNSIGNED NULL,
      applied_at DATETIME NULL,
      settled_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_adjustment_dispute (dispute_id),
      KEY idx_mpa_mentor_status (mentor_user_id, status),
      CONSTRAINT fk_mpadj_mentor FOREIGN KEY (mentor_user_id) REFERENCES mentor_profiles(user_id) ON DELETE RESTRICT,
      CONSTRAINT fk_mpadj_booking FOREIGN KEY (booking_id) REFERENCES mentoring_bookings(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mpadj_dispute FOREIGN KEY (dispute_id) REFERENCES mentoring_disputes(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mpadj_batch FOREIGN KEY (applied_batch_id) REFERENCES mentoring_payout_batches(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mpadj_creator FOREIGN KEY (created_by_admin_id) REFERENCES users(id) ON DELETE RESTRICT,
      CONSTRAINT fk_mpadj_settler FOREIGN KEY (settled_by_admin_id) REFERENCES users(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  ],
];

const DEFAULT_CATEGORIES = [
  {
    code: "CAREER_CONSULTATION",
    name: "Career Consultation",
    description: "Konsultasi 1-on-1 untuk perencanaan karier, transisi bidang, dan strategi pengembangan kompetensi.",
    durationMinutes: 60,
    priceIdr: 100000,
    mentorFeeIdr: 60000,
    platformFeeIdr: 40000,
  },
  {
    code: "PROJECT_MENTORING",
    name: "Project Mentoring",
    description: "Bimbingan teknis 1-on-1 untuk review arsitektur, debugging, dan penyempurnaan portofolio project.",
    durationMinutes: 60,
    priceIdr: 150000,
    mentorFeeIdr: 90000,
    platformFeeIdr: 60000,
  },
  {
    code: "HUMAN_CV_REVIEW",
    name: "Human CV Review",
    description: "Bedah CV dan portofolio secara langsung bersama mentor industri untuk posisi target.",
    durationMinutes: 60,
    priceIdr: 120000,
    mentorFeeIdr: 75000,
    platformFeeIdr: 45000,
  },
  {
    code: "INTERVIEW_PREP",
    name: "Interview Preparation",
    description: "Simulasi wawancara kerja (mock interview) dan feedback mendalam bersama praktisi.",
    durationMinutes: 60,
    priceIdr: 150000,
    mentorFeeIdr: 90000,
    platformFeeIdr: 60000,
  },
];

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
    throw new Error(`Unsafe TEST_DB_NAME "${testDbGuard}" for ${MIGRATION_VERSION}.`);
  }
  const dbUrl = testDbGuard
    ? process.env.DATABASE_URL
    : process.env.DATABASE_URL || loadEnv().DATABASE_URL;
  if (!dbUrl) {
    throw new Error(`DATABASE_URL is required for ${MIGRATION_VERSION}.`);
  }
  const u = new URL(dbUrl);
  const dbName = u.pathname.slice(1);
  if (testDbGuard && dbName !== testDbGuard) {
    throw new Error(`${MIGRATION_VERSION} target mismatch: URL db="${dbName}", expected="${testDbGuard}".`);
  }
  if (testDbGuard && dbName === "bakat_kita") {
    throw new Error(`Refusing to run ${MIGRATION_VERSION} on bakat_kita when TEST_DB_NAME is set.`);
  }

  const conn = await mysql.createConnection({
    host: u.hostname,
    port: Number(u.port || 3306),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: dbName,
  });

  const startedAtMs = Date.now();
  const checksumInput = TABLE_DDLS.map(([, sql]) => sql).join("\n;\n");
  const checksum = crypto.createHash("sha256").update(checksumInput).digest("hex");

  try {
    const [[dbRow]] = await conn.query("SELECT DATABASE() AS db");
    if (dbRow?.db !== dbName || (testDbGuard && dbRow?.db !== testDbGuard)) {
      throw new Error(`${MIGRATION_VERSION} SELECT DATABASE() mismatch: got="${dbRow?.db}", expected="${dbName}".`);
    }
    console.log(`[${MIGRATION_VERSION}] Verified target database: ${dbRow.db}`);

    await conn.execute(
      `INSERT INTO schema_migrations (version, name, checksum, status, started_at)
       VALUES (?, ?, ?, 'RUNNING', UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE
         checksum = VALUES(checksum),
         status = IF(status = 'APPLIED', 'APPLIED', 'RUNNING'),
         error_message = NULL`,
      [MIGRATION_VERSION, MIGRATION_NAME, checksum]
    );

    for (const [tableName, ddl] of TABLE_DDLS) {
      await conn.execute(ddl);
      console.log(`[${MIGRATION_VERSION}] Ensured table: ${tableName}`);
    }

    for (const cat of DEFAULT_CATEGORIES) {
      if (cat.priceIdr !== cat.mentorFeeIdr + cat.platformFeeIdr) {
        throw new Error(`Invalid fee split for category ${cat.code}`);
      }
      await conn.execute(
        `INSERT INTO mentoring_categories
           (code, name, description, duration_minutes, price_idr, mentor_fee_idr, platform_fee_idr, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE
           code = VALUES(code)`,
        [
          cat.code,
          cat.name,
          cat.description,
          cat.durationMinutes,
          cat.priceIdr,
          cat.mentorFeeIdr,
          cat.platformFeeIdr,
        ]
      );
    }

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
          tables: TABLE_DDLS.map(([t]) => t),
          seededCategories: DEFAULT_CATEGORIES.map((c) => c.code),
          durationMs,
        },
        null,
        2
      )
    );
  } catch (err) {
    await conn
      .execute(
        `UPDATE schema_migrations
         SET status = 'FAILED', finished_at = UTC_TIMESTAMP(), error_message = ?
         WHERE version = ?`,
        [String(err?.message || err).slice(0, 500), MIGRATION_VERSION]
      )
      .catch(() => {});
    console.error(`MIGRATION_${MIGRATION_VERSION}_FAILED:`, err);
    process.exitCode = 1;
  } finally {
    await conn.end();
  }
}

run();
