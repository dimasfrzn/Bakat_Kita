import "dotenv/config";
import mysql from "mysql2/promise";

const PLANS = [
  {
    slug: "12-bulan",
    name: "12 Bulan",
    subtitle: "Paket Video E-Learning",
    durationMonths: 12,
    normalPriceIdr: 4200000,
    promoPriceIdr: 179000,
    isFeatured: 0,
    badgeText: null,
    sortOrder: 1,
  },
  {
    slug: "6-bulan",
    name: "6 Bulan",
    subtitle: "Paket Video E-Learning",
    durationMonths: 6,
    normalPriceIdr: 2100000,
    promoPriceIdr: 99000,
    isFeatured: 1,
    badgeText: "Paling Hemat",
    sortOrder: 2,
  },
  {
    slug: "1-bulan",
    name: "1 Bulan",
    subtitle: "Paket Video E-Learning",
    durationMonths: 1,
    normalPriceIdr: 350000,
    promoPriceIdr: 29000,
    isFeatured: 0,
    badgeText: null,
    sortOrder: 3,
  },
];

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    const [[ver]] = await conn.query("SELECT VERSION() AS version, DATABASE() AS dbName");
    const testDbGuard = process.env.TEST_DB_NAME ? String(process.env.TEST_DB_NAME).trim() : "";
    if (testDbGuard && (testDbGuard !== "bakat_kita_test" || ver?.dbName !== testDbGuard)) {
      throw new Error(`Subscription migration target mismatch: got="${ver?.dbName}", expected="${testDbGuard}".`);
    }
    if (process.env.DB_NAME && ver?.dbName !== process.env.DB_NAME) {
      throw new Error(`Subscription migration DB_NAME mismatch: got="${ver?.dbName}", expected="${process.env.DB_NAME}".`);
    }
    console.log(`Connected to ${ver.dbName} (MySQL ${ver.version})`);

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS subscription_plans (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        slug VARCHAR(60) NOT NULL,
        name VARCHAR(120) NOT NULL,
        subtitle VARCHAR(120) NOT NULL DEFAULT 'Paket Video E-Learning',
        duration_months TINYINT UNSIGNED NOT NULL,
        normal_price_idr INT UNSIGNED NOT NULL,
        promo_price_idr INT UNSIGNED NOT NULL,
        is_featured TINYINT(1) NOT NULL DEFAULT 0,
        badge_text VARCHAR(60) NULL,
        sort_order TINYINT UNSIGNED NOT NULL DEFAULT 1,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_subscription_plans_slug (slug),
        KEY idx_subscription_plans_active (is_active, sort_order)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS subscription_orders (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        order_code VARCHAR(60) NOT NULL,
        user_id BIGINT UNSIGNED NOT NULL,
        plan_id BIGINT UNSIGNED NOT NULL,
        duration_months TINYINT UNSIGNED NOT NULL,
        is_promo_applied TINYINT(1) NOT NULL DEFAULT 0,
        normal_price_idr INT UNSIGNED NOT NULL,
        discount_idr INT UNSIGNED NOT NULL DEFAULT 0,
        total_idr INT UNSIGNED NOT NULL,
        payment_method ENUM('QRIS','VIRTUAL_ACCOUNT','CARD') NOT NULL,
        bank_code VARCHAR(30) NULL,
        va_number VARCHAR(40) NULL,
        qris_payload TEXT NULL,
        gateway_trx_id VARCHAR(120) NULL,
        external_ref VARCHAR(120) NULL,
        status ENUM('PENDING','PAID','EXPIRED','CANCELLED','FAILED') NOT NULL DEFAULT 'PENDING',
        expires_at DATETIME NULL,
        paid_at DATETIME NULL,
        metadata_json JSON NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_subscription_orders_code (order_code),
        KEY idx_subscription_orders_user_status (user_id, status, expires_at),
        KEY idx_subscription_orders_plan (plan_id),
        CONSTRAINT fk_subscription_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
        CONSTRAINT fk_subscription_orders_plan FOREIGN KEY (plan_id) REFERENCES subscription_plans(id) ON DELETE RESTRICT ON UPDATE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS user_subscriptions (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT UNSIGNED NOT NULL,
        plan_id BIGINT UNSIGNED NOT NULL,
        subscription_order_id BIGINT UNSIGNED NOT NULL,
        status ENUM('ACTIVE','EXPIRED','CANCELLED') NOT NULL DEFAULT 'ACTIVE',
        starts_at DATETIME NOT NULL,
        expires_at DATETIME NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_user_subscriptions_order (subscription_order_id),
        KEY idx_user_subscriptions_user_window (user_id, status, starts_at, expires_at),
        CONSTRAINT fk_user_subscriptions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
        CONSTRAINT fk_user_subscriptions_plan FOREIGN KEY (plan_id) REFERENCES subscription_plans(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
        CONSTRAINT fk_user_subscriptions_order FOREIGN KEY (subscription_order_id) REFERENCES subscription_orders(id) ON DELETE RESTRICT ON UPDATE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS program_access_grants (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT UNSIGNED NOT NULL,
        program_id BIGINT UNSIGNED NOT NULL,
        source_type ENUM('PURCHASE','SUBSCRIPTION') NOT NULL,
        program_order_id BIGINT UNSIGNED NULL,
        user_subscription_id BIGINT UNSIGNED NULL,
        status ENUM('ACTIVE','EXPIRED','REVOKED') NOT NULL DEFAULT 'ACTIVE',
        expires_at DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_grant_purchase (user_id, program_id, program_order_id),
        UNIQUE KEY uq_grant_subscription (user_id, program_id, user_subscription_id),
        KEY idx_grant_user_program_status (user_id, program_id, status, expires_at),
        KEY idx_grant_subscription_ref (user_subscription_id),
        CONSTRAINT fk_grant_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
        CONSTRAINT fk_grant_program FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
        CONSTRAINT fk_grant_order FOREIGN KEY (program_order_id) REFERENCES program_orders(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
        CONSTRAINT fk_grant_subscription FOREIGN KEY (user_subscription_id) REFERENCES user_subscriptions(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
        CONSTRAINT chk_grant_exclusive_source CHECK (
          (source_type = 'PURCHASE' AND program_order_id IS NOT NULL AND user_subscription_id IS NULL)
          OR
          (source_type = 'SUBSCRIPTION' AND user_subscription_id IS NOT NULL AND program_order_id IS NULL)
        )
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    for (const plan of PLANS) {
      await conn.execute(
        `INSERT INTO subscription_plans
           (slug, name, subtitle, duration_months, normal_price_idr, promo_price_idr, is_featured, badge_text, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           subtitle = VALUES(subtitle),
           duration_months = VALUES(duration_months),
           normal_price_idr = VALUES(normal_price_idr),
           promo_price_idr = VALUES(promo_price_idr),
           is_featured = VALUES(is_featured),
           badge_text = VALUES(badge_text),
           sort_order = VALUES(sort_order),
           is_active = 1`,
        [
          plan.slug,
          plan.name,
          plan.subtitle,
          plan.durationMonths,
          plan.normalPriceIdr,
          plan.promoPriceIdr,
          plan.isFeatured,
          plan.badgeText,
          plan.sortOrder,
        ]
      );
    }

    // Safely backfill existing single-program purchases into program_access_grants without altering enrollments
    const [backfillRes] = await conn.execute(`
      INSERT IGNORE INTO program_access_grants
        (user_id, program_id, source_type, program_order_id, user_subscription_id, status, expires_at)
      SELECT e.user_id, e.program_id, 'PURCHASE', e.order_id, NULL, 'ACTIVE', NULL
      FROM enrollments e
      JOIN program_orders po ON po.id = e.order_id AND po.status = 'PAID'
      WHERE e.order_id IS NOT NULL
        AND e.program_id IS NOT NULL
        AND e.status IN ('ACTIVE', 'COMPLETED')
    `);

    const [planRows] = await conn.query(
      `SELECT slug, name, duration_months, normal_price_idr, promo_price_idr, is_featured, badge_text FROM subscription_plans ORDER BY sort_order ASC`
    );
    const [[grantCount]] = await conn.query(
      `SELECT COUNT(*) AS cnt FROM program_access_grants WHERE source_type = 'PURCHASE'`
    );

    console.log("Seeded subscription_plans:", planRows);
    console.log("Backfilled PURCHASE grants (affectedRows):", backfillRes.affectedRows, "total PURCHASE grants:", grantCount.cnt);
  } finally {
    await conn.end();
  }
}

main().catch((error) => {
  console.error("Subscription migration failed:", error);
  process.exit(1);
});
