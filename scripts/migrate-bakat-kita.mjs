import mysql from "mysql2/promise";

const DB_CONFIG = {
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME || "bakat_kita",
};

async function columnExists(conn, table, column) {
  const [rows] = await conn.query(
    `SELECT COLUMN_NAME, IS_NULLABLE, COLUMN_TYPE FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column]
  );
  return rows[0] ?? null;
}

async function ensureColumn(conn, table, column, definitionSql) {
  const existing = await columnExists(conn, table, column);
  if (!existing) {
    await conn.query(`ALTER TABLE \`${table}\` ADD COLUMN ${definitionSql}`);
    return true;
  }
  return false;
}

async function ensureIndex(conn, table, indexName, indexSql) {
  const [rows] = await conn.query(
    `SELECT INDEX_NAME FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = ?`,
    [table, indexName]
  );
  if (rows.length === 0) {
    await conn.query(`ALTER TABLE \`${table}\` ADD ${indexSql}`);
    return true;
  }
  return false;
}

async function ensureForeignKey(conn, table, fkName, fkSql) {
  const [rows] = await conn.query(
    `SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND CONSTRAINT_NAME = ? AND CONSTRAINT_TYPE = 'FOREIGN KEY'`,
    [table, fkName]
  );
  if (rows.length === 0) {
    await conn.query(`ALTER TABLE \`${table}\` ADD CONSTRAINT \`${fkName}\` ${fkSql}`);
    return true;
  }
  return false;
}

async function main() {
  const conn = await mysql.createConnection(DB_CONFIG);
  const report = {
    database: DB_CONFIG.database,
    migrations: [],
    seededCareerPaths: 0,
    updatedProgramsPrice100: 0,
  };

  try {
    // 1. Ensure 3 core career_paths exist & link programs.career_path_id
    const corePaths = [
      {
        slug: "web-developer-frontend",
        name: "Web Development",
        description: "Jalur karier pengembangan aplikasi web modern dari fondasi HTML/CSS hingga React dan Backend.",
      },
      {
        slug: "ui-ux-designer",
        name: "UI/UX Design",
        description: "Jalur karier perancangan pengalaman pengguna, prototyping Figma, dan design system.",
      },
      {
        slug: "data-analyst",
        name: "Data Analytics",
        description: "Jalur karier pengolahan data, SQL analytics, dan visualisasi dashboard bisnis.",
      },
    ];

    for (const cp of corePaths) {
      const [existing] = await conn.query("SELECT id FROM career_paths WHERE slug = ? LIMIT 1", [cp.slug]);
      if (existing.length === 0) {
        await conn.query(
          "INSERT INTO career_paths (slug, name, description, is_active) VALUES (?, ?, ?, 1)",
          [cp.slug, cp.name, cp.description]
        );
        report.seededCareerPaths += 1;
      } else {
        await conn.query("UPDATE career_paths SET name = ?, updated_at = NOW() WHERE id = ?", [cp.name, existing[0].id]);
      }
    }

    const [allPaths] = await conn.query("SELECT id, slug FROM career_paths");
    const pathIdBySlug = new Map(allPaths.map((p) => [p.slug, p.id]));
    const categoryToPath = {
      code: pathIdBySlug.get("web-developer-frontend"),
      design: pathIdBySlug.get("ui-ux-designer"),
      data: pathIdBySlug.get("data-analyst"),
    };

    const [programRows] = await conn.query("SELECT id, category, career_path_id FROM programs");
    for (const prog of programRows) {
      const cpId = categoryToPath[prog.category] ?? null;
      await conn.query(
        "UPDATE programs SET price_idr = 100, currency = 'IDR', career_path_id = COALESCE(career_path_id, ?) WHERE id = ?",
        [cpId, prog.id]
      );
      report.updatedProgramsPrice100 += 1;
    }

    // 2. Extend program_orders non-destructively
    if (await ensureColumn(conn, "program_orders", "gateway_trx_id", "gateway_trx_id VARCHAR(120) NULL AFTER bank_code")) {
      report.migrations.push("program_orders.gateway_trx_id");
    }
    if (await ensureColumn(conn, "program_orders", "metadata_json", "metadata_json JSON NULL AFTER paid_at")) {
      report.migrations.push("program_orders.metadata_json");
    }
    if (await ensureIndex(conn, "program_orders", "idx_program_orders_user_program_status", "INDEX idx_program_orders_user_program_status (user_id, program_id, status)")) {
      report.migrations.push("idx_program_orders_user_program_status");
    }

    // 3. Extend program_payments non-destructively
    const statusCol = await columnExists(conn, "program_payments", "status");
    if (statusCol && !String(statusCol.COLUMN_TYPE).includes("'EXPIRED'")) {
      await conn.query(
        "ALTER TABLE program_payments MODIFY COLUMN status ENUM('PENDING','SUCCESS','FAILED','EXPIRED') NOT NULL DEFAULT 'PENDING'"
      );
      report.migrations.push("program_payments.status(+EXPIRED)");
    }
    if (await ensureColumn(conn, "program_payments", "va_number", "va_number VARCHAR(40) NULL AFTER bank_code")) {
      report.migrations.push("program_payments.va_number");
    }
    if (await ensureColumn(conn, "program_payments", "qris_payload", "qris_payload TEXT NULL AFTER va_number")) {
      report.migrations.push("program_payments.qris_payload");
    }
    if (await ensureColumn(conn, "program_payments", "gateway_trx_id", "gateway_trx_id VARCHAR(120) NULL AFTER external_ref")) {
      report.migrations.push("program_payments.gateway_trx_id");
    }
    if (await ensureColumn(conn, "program_payments", "expired_at", "expired_at DATETIME NULL AFTER paid_at")) {
      report.migrations.push("program_payments.expired_at");
    }
    if (await ensureColumn(conn, "program_payments", "metadata_json", "metadata_json JSON NULL AFTER expired_at")) {
      report.migrations.push("program_payments.metadata_json");
    }

    // 4. Extend enrollments non-destructively to support program-based enrollments cleanly
    const classIdCol = await columnExists(conn, "enrollments", "class_id");
    if (classIdCol && classIdCol.IS_NULLABLE === "NO") {
      await conn.query("ALTER TABLE enrollments MODIFY COLUMN class_id BIGINT UNSIGNED NULL");
      report.migrations.push("enrollments.class_id(NULLABLE)");
    }
    if (await ensureColumn(conn, "enrollments", "program_id", "program_id BIGINT UNSIGNED NULL AFTER class_id")) {
      report.migrations.push("enrollments.program_id");
    }
    if (await ensureColumn(conn, "enrollments", "order_id", "order_id BIGINT UNSIGNED NULL AFTER program_id")) {
      report.migrations.push("enrollments.order_id");
    }
    if (await ensureColumn(conn, "enrollments", "payment_id", "payment_id BIGINT UNSIGNED NULL AFTER order_id")) {
      report.migrations.push("enrollments.payment_id");
    }
    if (await ensureColumn(conn, "enrollments", "payment_verified_at", "payment_verified_at DATETIME NULL AFTER payment_id")) {
      report.migrations.push("enrollments.payment_verified_at");
    }
    if (await ensureIndex(conn, "enrollments", "uq_enrollments_user_program", "UNIQUE INDEX uq_enrollments_user_program (user_id, program_id)")) {
      report.migrations.push("uq_enrollments_user_program");
    }
    await ensureForeignKey(
      conn,
      "enrollments",
      "fk_enrollments_program",
      "FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE RESTRICT ON UPDATE RESTRICT"
    );
    await ensureForeignKey(
      conn,
      "enrollments",
      "fk_enrollments_order",
      "FOREIGN KEY (order_id) REFERENCES program_orders(id) ON DELETE SET NULL ON UPDATE RESTRICT"
    );
    await ensureForeignKey(
      conn,
      "enrollments",
      "fk_enrollments_payment",
      "FOREIGN KEY (payment_id) REFERENCES program_payments(id) ON DELETE SET NULL ON UPDATE RESTRICT"
    );

    // 5. Create program_lesson_progress table if not exists
    await conn.query(`
      CREATE TABLE IF NOT EXISTS program_lesson_progress (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        user_id BIGINT UNSIGNED NOT NULL,
        program_id BIGINT UNSIGNED NOT NULL,
        lesson_id BIGINT UNSIGNED NOT NULL,
        enrollment_id BIGINT UNSIGNED NOT NULL,
        status ENUM('COMPLETED') NOT NULL DEFAULT 'COMPLETED',
        completed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_lesson_progress_user_lesson (user_id, lesson_id),
        KEY idx_lesson_progress_user_program (user_id, program_id),
        CONSTRAINT fk_plp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
        CONSTRAINT fk_plp_program FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
        CONSTRAINT fk_plp_lesson FOREIGN KEY (lesson_id) REFERENCES program_lessons(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
        CONSTRAINT fk_plp_enrollment FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE RESTRICT ON UPDATE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    report.migrations.push("table:program_lesson_progress");

    // 6. Create program_reviews table if not exists
    await conn.query(`
      CREATE TABLE IF NOT EXISTS program_reviews (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        user_id BIGINT UNSIGNED NOT NULL,
        program_id BIGINT UNSIGNED NOT NULL,
        enrollment_id BIGINT UNSIGNED NOT NULL,
        rating TINYINT UNSIGNED NOT NULL,
        review_text TEXT NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_program_reviews_user_program (user_id, program_id),
        KEY idx_program_reviews_program (program_id),
        CONSTRAINT fk_pr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
        CONSTRAINT fk_pr_program FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
        CONSTRAINT fk_pr_enrollment FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE RESTRICT ON UPDATE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    report.migrations.push("table:program_reviews");

    // 7. Extend certificates non-destructively for program certificates
    if (await ensureColumn(conn, "certificates", "user_id", "user_id BIGINT UNSIGNED NULL AFTER enrollment_id")) {
      report.migrations.push("certificates.user_id");
    }
    if (await ensureColumn(conn, "certificates", "program_id", "program_id BIGINT UNSIGNED NULL AFTER user_id")) {
      report.migrations.push("certificates.program_id");
    }
    if (await ensureColumn(conn, "certificates", "recipient_name", "recipient_name VARCHAR(120) NULL AFTER holder_name")) {
      report.migrations.push("certificates.recipient_name");
    }
    if (await ensureColumn(conn, "certificates", "public_verification_token", "public_verification_token VARCHAR(64) NULL AFTER recipient_name")) {
      report.migrations.push("certificates.public_verification_token");
    }
    if (await ensureIndex(conn, "certificates", "uq_certificates_verification_token", "UNIQUE INDEX uq_certificates_verification_token (public_verification_token)")) {
      report.migrations.push("uq_certificates_verification_token");
    }
    await ensureForeignKey(
      conn,
      "certificates",
      "fk_certificates_user",
      "FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE RESTRICT"
    );
    await ensureForeignKey(
      conn,
      "certificates",
      "fk_certificates_program",
      "FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE RESTRICT ON UPDATE RESTRICT"
    );

    console.log(JSON.stringify({ ok: true, report }, null, 2));
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
