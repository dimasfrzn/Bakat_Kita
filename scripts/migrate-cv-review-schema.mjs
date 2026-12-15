import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const CV_REVIEW_DDL = [
  {
    name: "cv_review_plans",
    sql: `CREATE TABLE IF NOT EXISTS cv_review_plans (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      slug VARCHAR(60) COLLATE utf8mb4_unicode_ci NOT NULL,
      name VARCHAR(120) COLLATE utf8mb4_unicode_ci NOT NULL,
      duration_days INT UNSIGNED NOT NULL,
      quota_limit INT UNSIGNED DEFAULT NULL,
      price_idr INT UNSIGNED NOT NULL,
      badge_text VARCHAR(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
      features_json JSON NOT NULL,
      is_featured TINYINT(1) NOT NULL DEFAULT '0',
      sort_order TINYINT UNSIGNED NOT NULL DEFAULT '1',
      is_active TINYINT(1) NOT NULL DEFAULT '1',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY slug (slug)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  },
  {
    name: "cv_review_orders",
    sql: `CREATE TABLE IF NOT EXISTS cv_review_orders (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      order_code VARCHAR(60) COLLATE utf8mb4_unicode_ci NOT NULL,
      user_id BIGINT UNSIGNED NOT NULL,
      plan_id BIGINT UNSIGNED NOT NULL,
      duration_days INT UNSIGNED NOT NULL,
      quota_limit INT UNSIGNED DEFAULT NULL,
      total_idr INT UNSIGNED NOT NULL,
      payment_method ENUM('QRIS','VIRTUAL_ACCOUNT') COLLATE utf8mb4_unicode_ci NOT NULL,
      bank_code VARCHAR(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
      va_number VARCHAR(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
      qris_payload TEXT COLLATE utf8mb4_unicode_ci,
      gateway_trx_id VARCHAR(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
      external_ref VARCHAR(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
      status ENUM('PENDING','PAID','EXPIRED','CANCELLED','FAILED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
      expires_at DATETIME NOT NULL,
      paid_at DATETIME DEFAULT NULL,
      metadata_json JSON DEFAULT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY order_code (order_code),
      KEY idx_cv_orders_user (user_id, status),
      KEY fk_cv_orders_plan (plan_id),
      CONSTRAINT fk_cv_orders_plan FOREIGN KEY (plan_id) REFERENCES cv_review_plans (id),
      CONSTRAINT fk_cv_orders_user FOREIGN KEY (user_id) REFERENCES users (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  },
  {
    name: "cv_review_subscriptions",
    sql: `CREATE TABLE IF NOT EXISTS cv_review_subscriptions (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id BIGINT UNSIGNED NOT NULL,
      plan_id BIGINT UNSIGNED NOT NULL,
      order_id BIGINT UNSIGNED NOT NULL,
      status ENUM('ACTIVE','EXPIRED','CANCELLED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
      quota_total INT UNSIGNED DEFAULT NULL,
      quota_used INT UNSIGNED NOT NULL DEFAULT '0',
      starts_at DATETIME NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY order_id (order_id),
      KEY idx_cv_sub_user_status (user_id, status, expires_at),
      KEY fk_cv_sub_plan (plan_id),
      CONSTRAINT fk_cv_sub_order FOREIGN KEY (order_id) REFERENCES cv_review_orders (id),
      CONSTRAINT fk_cv_sub_plan FOREIGN KEY (plan_id) REFERENCES cv_review_plans (id),
      CONSTRAINT fk_cv_sub_user FOREIGN KEY (user_id) REFERENCES users (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  },
  {
    name: "cv_reviews",
    sql: `CREATE TABLE IF NOT EXISTS cv_reviews (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id BIGINT UNSIGNED NOT NULL,
      subscription_id BIGINT UNSIGNED NOT NULL,
      file_name VARCHAR(255) COLLATE utf8mb4_unicode_ci NOT NULL,
      file_mime VARCHAR(120) COLLATE utf8mb4_unicode_ci NOT NULL,
      file_size_bytes INT UNSIGNED NOT NULL,
      target_role VARCHAR(160) COLLATE utf8mb4_unicode_ci NOT NULL,
      overall_score TINYINT UNSIGNED NOT NULL,
      ats_score TINYINT UNSIGNED DEFAULT NULL,
      summary_text TEXT COLLATE utf8mb4_unicode_ci NOT NULL,
      strengths_json JSON NOT NULL,
      improvements_json JSON NOT NULL,
      ats_notes_json JSON DEFAULT NULL,
      rewrite_suggestions_json JSON DEFAULT NULL,
      model_used VARCHAR(80) COLLATE utf8mb4_unicode_ci NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_cv_reviews_user (user_id, created_at),
      KEY fk_cv_reviews_sub (subscription_id),
      CONSTRAINT fk_cv_reviews_sub FOREIGN KEY (subscription_id) REFERENCES cv_review_subscriptions (id),
      CONSTRAINT fk_cv_reviews_user FOREIGN KEY (user_id) REFERENCES users (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  },
  {
    name: "password_reset_tokens",
    sql: `CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id BIGINT UNSIGNED NOT NULL,
      token_hash CHAR(64) COLLATE utf8mb4_unicode_ci NOT NULL,
      expires_at DATETIME NOT NULL,
      used_at DATETIME DEFAULT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_prt_token_hash (token_hash),
      KEY idx_prt_user (user_id, used_at, expires_at),
      CONSTRAINT fk_prt_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  },
];

const CV_PLANS_SEED = [
  {
    slug: "starter",
    name: "Starter",
    durationDays: 30,
    quotaLimit: 2,
    priceIdr: 99000,
    badgeText: null,
    featuresJson: JSON.stringify([
      "2 kali review CV oleh AI",
      "Skor ATS & ringkasan kekuatan CV",
      "Rekomendasi perbaikan per bagian",
    ]),
    isFeatured: 0,
    sortOrder: 1,
  },
  {
    slug: "professional",
    name: "Professional",
    durationDays: 60,
    quotaLimit: 5,
    priceIdr: 199000,
    badgeText: "Populer",
    featuresJson: JSON.stringify([
      "5 kali review CV oleh AI",
      "Analisis kecocokan ATS mendalam",
      "Saran penulisan ulang poin pengalaman",
    ]),
    isFeatured: 1,
    sortOrder: 2,
  },
  {
    slug: "ultimate",
    name: "Ultimate",
    durationDays: 90,
    quotaLimit: null,
    priceIdr: 499000,
    badgeText: "Unlimited",
    featuresJson: JSON.stringify([
      "Review CV tanpa batas kuota selama 90 hari",
      "Analisis ATS & rekomendasi role target",
      "Saran penulisan ulang lengkap siap pakai",
    ]),
    isFeatured: 0,
    sortOrder: 3,
  },
];

async function main() {
  const testDbGuard = process.env.TEST_DB_NAME ? String(process.env.TEST_DB_NAME).trim() : "";
  if (testDbGuard && testDbGuard !== "bakat_kita_test") {
    throw new Error(`Unsafe TEST_DB_NAME "${testDbGuard}"`);
  }

  const targetDb = testDbGuard || String(process.env.DB_NAME || "").trim();
  if (!targetDb) {
    throw new Error("Target database name is required.");
  }

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: targetDb,
  });

  try {
    const [[dbRow]] = await conn.query("SELECT DATABASE() AS db");
    if (dbRow?.db !== targetDb || (testDbGuard && dbRow?.db !== "bakat_kita_test")) {
      throw new Error(`SELECT DATABASE() mismatch: got="${dbRow?.db}", expected="${targetDb}".`);
    }
    console.log(`[migrate-cv-review-schema] Verified target database: ${dbRow.db}`);

    for (const ddl of CV_REVIEW_DDL) {
      await conn.execute(ddl.sql);
    }

    for (const plan of CV_PLANS_SEED) {
      await conn.execute(
        `INSERT IGNORE INTO cv_review_plans
           (slug, name, duration_days, quota_limit, price_idr, badge_text, features_json, is_featured, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          plan.slug,
          plan.name,
          plan.durationDays,
          plan.quotaLimit,
          plan.priceIdr,
          plan.badgeText,
          plan.featuresJson,
          plan.isFeatured,
          plan.sortOrder,
        ]
      );
    }

    const [planRows] = await conn.query(
      `SELECT slug, price_idr, quota_limit, duration_days FROM cv_review_plans ORDER BY sort_order ASC`
    );
    console.log("[migrate-cv-review-schema] Plans ready:", JSON.stringify(planRows));
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error("[migrate-cv-review-schema] FAILED:", err.message);
  process.exit(1);
});
