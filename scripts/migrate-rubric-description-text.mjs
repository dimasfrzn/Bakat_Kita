import "dotenv/config";
import mysql from "mysql2/promise";

async function main() {
  const pool = await mysql.createPool(process.env.DATABASE_URL);
  try {
    const [cols] = await pool.execute(
      `SELECT DATA_TYPE, COLUMN_TYPE
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'program_project_rubrics'
         AND COLUMN_NAME = 'description'
       LIMIT 1`
    );

    if (cols.length === 0) {
      throw new Error("Kolom program_project_rubrics.description tidak ditemukan.");
    }

    const beforeType = cols[0].COLUMN_TYPE;
    if (String(cols[0].DATA_TYPE).toLowerCase() !== "text") {
      await pool.execute(
        `ALTER TABLE program_project_rubrics MODIFY COLUMN description TEXT NULL`
      );
      console.log(`Updated program_project_rubrics.description: ${beforeType} -> text`);
    } else {
      console.log(`Column program_project_rubrics.description is already ${beforeType}`);
    }
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
