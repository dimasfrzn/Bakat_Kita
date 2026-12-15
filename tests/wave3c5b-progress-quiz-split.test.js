import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Wave 3C-5B: progress-quiz-service.js exports all 3 quiz functions and preserves acyclic DAG", () => {
  const quizSrc = readRepoFile("lib/programs/progress-quiz-service.js");
  const facadeSrc = readRepoFile("lib/programs/progress-service.js");

  for (const fnName of [
    "getStageQuizPayload",
    "submitStageQuiz",
    "getStageQuizAttemptHistory",
  ]) {
    assert.match(
      quizSrc,
      new RegExp(`export\\s+async\\s+function\\s+${fnName}\\b`),
      `progress-quiz-service.js missing ${fnName}`
    );
    assert.match(
      facadeSrc,
      new RegExp(`export\\s*\\{[\\s\\S]*\\b${fnName}\\b[\\s\\S]*\\}`),
      `Facade missing re-export for ${fnName}`
    );
  }

  // DAG check: progress-quiz-service must import core & queries, never facade
  assert.match(quizSrc, /@\/lib\/programs\/progress-core/);
  assert.match(quizSrc, /@\/lib\/programs\/progress-queries/);
  assert.doesNotMatch(quizSrc, /@\/lib\/programs\/progress-service/);
});

test("Wave 3C-5B: progress-service.js retains all 11 named exports and quiz caller compatibility", () => {
  const facadeSrc = readRepoFile("lib/programs/progress-service.js");
  const expectedExports = [
    "getOrderedProgramLessons",
    "getOrderedProgramStages",
    "getFirstActiveEnrollmentProgram",
    "getProgramProgressSnapshot",
    "listUserEnrolledRoadmaps",
    "completeProgramLesson",
    "updateLearningState",
    "getStageQuizPayload",
    "submitStageQuiz",
    "completeProgramStage",
    "getStageQuizAttemptHistory",
  ];

  for (const name of expectedExports) {
    const isDirectExport = new RegExp(`export\\s+async\\s+function\\s+${name}\\b`).test(facadeSrc);
    const isReExport = new RegExp(`export\\s*\\{[\\s\\S]*\\b${name}\\b[\\s\\S]*\\}`).test(facadeSrc);
    assert.ok(isDirectExport || isReExport, `Facade missing export: ${name}`);
  }

  const quizRoute = readRepoFile("app/api/programs/[id]/stages/[stageId]/quiz/route.js");
  assert.ok(quizRoute.includes("@/lib/programs/progress-service"));
  assert.match(quizRoute, /\bgetStageQuizPayload\b/);
  assert.match(quizRoute, /\bsubmitStageQuiz\b/);
});

test("Wave 3C-5B: submitStageQuiz preserves 3-write transaction boundary, rollback/release, and permanent quiz pass", () => {
  const quizSrc = readRepoFile("lib/programs/progress-quiz-service.js");
  const submitSrc = quizSrc.slice(quizSrc.indexOf("export async function submitStageQuiz"));

  const beginIdx = submitSrc.indexOf("await conn.beginTransaction()");
  const insertAttemptIdx = submitSrc.indexOf("INSERT INTO program_stage_quiz_attempts");
  const upsertStageProgressIdx = submitSrc.indexOf("INSERT INTO program_stage_progress");
  const upsertLearningStateIdx = submitSrc.indexOf("INSERT INTO program_learning_states");
  const commitIdx = submitSrc.indexOf("await conn.commit()");
  const rollbackIdx = submitSrc.indexOf("await conn.rollback()");
  const releaseIdx = submitSrc.indexOf("conn.release()");
  const postCommitSnapshotIdx = submitSrc.indexOf("const snapshot = await getProgramProgressSnapshot(userId, programId)");

  assert.ok(submitSrc.includes("const conn = await pool.getConnection()"));
  assert.ok(beginIdx > 0);
  assert.ok(beginIdx < insertAttemptIdx);
  assert.ok(insertAttemptIdx < upsertStageProgressIdx);
  assert.ok(upsertStageProgressIdx < upsertLearningStateIdx);
  assert.ok(upsertLearningStateIdx < commitIdx);
  assert.ok(commitIdx < rollbackIdx);
  assert.ok(rollbackIdx < releaseIdx);
  assert.ok(releaseIdx < postCommitSnapshotIdx);

  // Unlimited attempts + permanent quiz_passed = 1
  assert.match(submitSrc, /GREATEST\(quiz_best_score,\s*VALUES\(quiz_best_score\)\)/);
  assert.match(submitSrc, /IF\(quiz_passed = 1 OR VALUES\(quiz_passed\) = 1,\s*1,\s*0\)/);
});
