// Applies the application's OWN idempotent lazy-DDL initializers to the isolated test database,
// strictly limited to what the W4-01 service integration tests need:
//   - learning state / stage progress / stage quiz attempts  (Progress Service)
//   - program projects / rubrics / submissions                (Mentor + Submission services)
//   - user_activities                                          (Progress Service activity log)
// It refuses to run unless the app pool verifiably points at bakat_kita_test.
import { assertValidTestDbName, prepareTestDbEnv } from "../tests/helpers/test-db.js";
import { register } from "node:module";

async function main() {
  assertValidTestDbName();
  const { testDbName } = prepareTestDbEnv();
  register(new URL("../tests/helpers/service-loader-hooks.mjs", import.meta.url));

  const { default: pool } = await import("@/lib/db/connection");
  try {
    const [rows] = await pool.query("SELECT DATABASE() AS db");
    if (rows?.[0]?.db !== testDbName) {
      throw new Error(`Lazy schema target mismatch: got="${rows?.[0]?.db}", expected="${testDbName}".`);
    }
    console.log(`[setup-test-lazy-schema] Verified target database: ${rows[0].db}`);

    const { ensureLearningStateTables } = await import("@/lib/programs/learning-state-schema");
    const { ensureProjectTables } = await import("@/lib/projects/project-schema");
    const { ensureUserActivitiesTable } = await import("@/lib/activity/log-activity");

    await ensureLearningStateTables();
    await ensureProjectTables();
    await ensureUserActivitiesTable();
    // skill_question_meta is created in seed-skill-assessment-bank.mjs and required by Career Service.
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS skill_question_meta (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        skill_question_id BIGINT UNSIGNED NOT NULL,
        difficulty ENUM('beginner','intermediate','advanced') NOT NULL DEFAULT 'beginner',
        explanation TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_skill_question_meta_qid (skill_question_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log("[setup-test-lazy-schema] learning state, project, activity and skill_question_meta tables ready.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("[setup-test-lazy-schema] FAILED:", err.message);
  process.exit(1);
});
