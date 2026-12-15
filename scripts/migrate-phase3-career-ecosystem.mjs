import "dotenv/config";
import mysql from "mysql2/promise";

async function addColumnIfMissing(pool, tableName, columnName, alterSql) {
  const [cols] = await pool.execute(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND COLUMN_NAME = ?
     LIMIT 1`,
    [tableName, columnName]
  );
  if (cols.length === 0) {
    await pool.execute(alterSql);
    console.log(`Added ${tableName}.${columnName}`);
  } else {
    console.log(`Column ${tableName}.${columnName} already exists`);
  }
}

async function main() {
  const pool = await mysql.createPool(process.env.DATABASE_URL);
  try {
    await addColumnIfMissing(
      pool,
      "career_paths",
      "image_url",
      "ALTER TABLE career_paths ADD COLUMN image_url VARCHAR(255) NULL AFTER description"
    );
    await addColumnIfMissing(
      pool,
      "skill_questions",
      "weight",
      "ALTER TABLE skill_questions ADD COLUMN weight TINYINT UNSIGNED NOT NULL DEFAULT 1 AFTER is_active"
    );
    await addColumnIfMissing(
      pool,
      "skill_assessment_question_snapshots",
      "weight",
      "ALTER TABLE skill_assessment_question_snapshots ADD COLUMN weight TINYINT UNSIGNED NOT NULL DEFAULT 1 AFTER question_text"
    );
    await addColumnIfMissing(
      pool,
      "skill_assessment_results",
      "weighted_score",
      "ALTER TABLE skill_assessment_results ADD COLUMN weighted_score DECIMAL(5,2) NULL AFTER total_count"
    );
    console.log("Phase 3 non-destructive migration completed.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Phase 3 migration failed:", err);
  process.exit(1);
});
