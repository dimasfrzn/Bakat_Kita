import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Wave 3C-5A: progress-service.js preserves all 11 named exports as public facade", () => {
  const facade = readRepoFile("lib/programs/progress-service.js");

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
    const isDirectExport = new RegExp(`export\\s+async\\s+function\\s+${name}\\b`).test(facade);
    const isReExport = new RegExp(`export\\s*\\{[\\s\\S]*\\b${name}\\b[\\s\\S]*\\}`).test(facade);
    assert.ok(isDirectExport || isReExport, `Facade missing public export: ${name}`);
  }
});

test("Wave 3C-5A: dependency graph across progress modules is strictly acyclic (DAG)", () => {
  const queriesSrc = readRepoFile("lib/programs/progress-queries.js");
  const coreSrc = readRepoFile("lib/programs/progress-core.js");
  const roadmapSrc = readRepoFile("lib/programs/progress-roadmap-service.js");

  // Level 0 (queries) must not import any progress-* module
  assert.doesNotMatch(queriesSrc, /@\/lib\/programs\/progress-/);

  // Level 1 (core) must only import queries, never facade or roadmap
  assert.match(coreSrc, /@\/lib\/programs\/progress-queries/);
  assert.doesNotMatch(coreSrc, /@\/lib\/programs\/progress-service/);
  assert.doesNotMatch(coreSrc, /@\/lib\/programs\/progress-roadmap-service/);

  // Level 2 (roadmap) must only import queries and core, never facade
  assert.match(roadmapSrc, /@\/lib\/programs\/progress-queries/);
  assert.match(roadmapSrc, /@\/lib\/programs\/progress-core/);
  assert.doesNotMatch(roadmapSrc, /@\/lib\/programs\/progress-service/);
});

test("Wave 3C-5A: all 9 production callers remain compatible with @/lib/programs/progress-service", () => {
  const callers = [
    ["app/(dashboard)/learning/page.js", ["getFirstActiveEnrollmentProgram"]],
    ["app/(dashboard)/roadmap/page.js", ["listUserEnrolledRoadmaps"]],
    ["app/api/programs/[id]/learning-state/route.js", ["updateLearningState"]],
    ["app/api/programs/[id]/lessons/[lessonId]/complete/route.js", ["completeProgramLesson"]],
    ["app/api/programs/[id]/progress/route.js", ["getProgramProgressSnapshot"]],
    ["app/api/programs/[id]/stages/[stageId]/complete/route.js", ["completeProgramStage"]],
    ["app/api/programs/[id]/stages/[stageId]/quiz/route.js", ["getStageQuizPayload", "submitStageQuiz"]],
    ["lib/dashboard/dashboard-service.js", ["listUserEnrolledRoadmaps"]],
    ["lib/projects/project-service.js", ["getProgramProgressSnapshot"]],
  ];

  for (const [file, symbols] of callers) {
    const src = readRepoFile(file);
    assert.ok(src.includes("@/lib/programs/progress-service"), `${file} must import from facade`);
    for (const sym of symbols) {
      assert.match(src, new RegExp(`\\b${sym}\\b`), `${file} missing symbol ${sym}`);
    }
  }
});

test("Wave 3C-5A: core business rules and non-transactional completeProgramStage remain intact", () => {
  const coreSrc = readRepoFile("lib/programs/progress-core.js");
  const facadeSrc = readRepoFile("lib/programs/progress-service.js");
  const quizSrc = readRepoFile("lib/programs/progress-quiz-service.js");

  assert.match(coreSrc, /const canClaimCompletion = allLearningCompleted && !hasCompletionCertificate;/);
  assert.match(
    coreSrc,
    /const canClaimAchievement =\s*allLearningCompleted && hasProject && projectApproved && !hasAchievementCertificate;/
  );
  assert.match(facadeSrc, /export async function completeProgramStage/);
  assert.match(facadeSrc, /UPDATE enrollments\s+SET status = 'COMPLETED'/);
  assert.match(quizSrc, /export async function submitStageQuiz/);
  assert.match(quizSrc, /await conn\.beginTransaction\(\)/);
});
