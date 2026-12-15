import "server-only";

import pool from "@/lib/db/connection";

let ensurePromise = null;

/**
 * Ensures subscription tables exist in `bakat_kita` without altering existing tables or data.
 */
export async function ensureSubscriptionTables() {
  if (ensurePromise) return ensurePromise;

  ensurePromise = (async () => {
    await pool.execute(`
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

    await pool.execute(`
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

    await pool.execute(`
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

    await pool.execute(`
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
  })();

  return ensurePromise;
}
