import "server-only";

import pool from "@/lib/db/connection";

let ensureCertSchemaPromise = null;

async function ensureDualTypeCertificateColumns() {
  const [cols] = await pool.execute(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'certificates'`
  );
  const colNames = new Set(cols.map((c) => c.COLUMN_NAME));

  if (!colNames.has("certificate_type")) {
    await pool.execute(
      `ALTER TABLE certificates
       ADD COLUMN certificate_type ENUM('COMPLETION','ACHIEVEMENT') NOT NULL DEFAULT 'COMPLETION' AFTER status`
    );
  }
  if (!colNames.has("project_title")) {
    await pool.execute(
      `ALTER TABLE certificates
       ADD COLUMN project_title VARCHAR(180) NULL AFTER class_title`
    );
  }
  if (!colNames.has("final_score")) {
    await pool.execute(
      `ALTER TABLE certificates
       ADD COLUMN final_score DECIMAL(5,2) NULL AFTER project_title`
    );
  }

  const [indexes] = await pool.execute(
    `SELECT INDEX_NAME, GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) AS cols
     FROM INFORMATION_SCHEMA.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'certificates'
     GROUP BY INDEX_NAME`
  );
  const idxMap = new Map(indexes.map((i) => [i.INDEX_NAME, i.cols]));

  if (idxMap.get("uq_certificates_3") === "enrollment_id,version_no") {
    await pool.execute(
      `ALTER TABLE certificates
       DROP INDEX uq_certificates_3,
       ADD UNIQUE KEY uq_certificates_3 (enrollment_id, certificate_type, version_no)`
    );
  }

  if (idxMap.get("uqg_certificates_1") === "issued_enrollment_key") {
    await pool.execute(
      `ALTER TABLE certificates
       DROP INDEX uqg_certificates_1,
       ADD UNIQUE KEY uqg_certificates_1 (issued_enrollment_key, certificate_type)`
    );
  }
}

export async function ensureCertificateDualTypeSchema() {
  if (!ensureCertSchemaPromise) {
    ensureCertSchemaPromise = ensureDualTypeCertificateColumns().catch((err) => {
      ensureCertSchemaPromise = null;
      throw err;
    });
  }
  return ensureCertSchemaPromise;
}
