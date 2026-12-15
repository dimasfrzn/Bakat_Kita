import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function countMatches(src, regex) {
  return (src.match(regex) || []).length;
}

test("Wave 3C-4B: ProgramLessonWorkspace retains all hooks, effect deps, 7 handlers, 6 endpoints, guards, and feedback", () => {
  const parentSrc = readRepoFile("components/learning/program-lesson-workspace.js");

  assert.equal(countMatches(parentSrc, /\buseState\s*\(/g), 16, "Parent must retain 16 useState hooks");
  assert.equal(countMatches(parentSrc, /\buseRef\s*\(/g), 1, "Parent must retain 1 useRef hook");
  assert.equal(countMatches(parentSrc, /\buseMemo\s*\(/g), 6, "Parent must retain 6 useMemo hooks");
  assert.equal(countMatches(parentSrc, /\buseCallback\s*\(/g), 0, "Parent must retain 0 useCallback hooks");
  assert.equal(countMatches(parentSrc, /\buseEffect\s*\(/g), 4, "Parent must retain 4 useEffect hooks");

  // Exact dependency arrays preserved
  assert.ok(parentSrc.includes("}, [details?.slug]);"));
  assert.ok(parentSrc.includes("}, [programId, requestedLessonId, requestedStageId]);"));
  assert.ok(
    parentSrc.includes(
      "}, [activeLesson?.id, activeMode, activeStage?.id, details?.id, isEnrolled, isStageUnlocked, progressState]);"
    )
  );
  assert.ok(
    parentSrc.includes(
      "}, [activeMode, activeStage?.id, programId, isEnrolled, isStageUnlocked, progressState]);"
    )
  );

  // All 7 handlers remain in parent
  for (const fnName of [
    "handleSelectLesson",
    "handleSelectQuiz",
    "handleSelectQuizOption",
    "handleSubmitQuiz",
    "handleRetryQuiz",
    "handleMarkStageComplete",
    "handleCompleteSingleLesson",
  ]) {
    assert.match(parentSrc, new RegExp(`function ${fnName}\\b`), `Parent missing handler: ${fnName}`);
  }

  // All 6 API endpoints remain in parent
  for (const endpoint of [
    "/api/programs/${programId}/progress",
    "/api/programs/${programId}/learning-state",
    "/api/programs/${programId}/stages/${activeStage.id}/quiz",
    "/api/programs/${details.id}/stages/${activeStage.id}/quiz",
    "/api/programs/${details.id}/stages/${activeStage.id}/complete",
    "/api/programs/${details.id}/lessons/${lessonId}/complete",
  ]) {
    assert.ok(parentSrc.includes(endpoint), `Parent missing API endpoint: ${endpoint}`);
  }

  // Outer JSX guards, feedback banners, FALLBACK_VIDEO_SRC, and Wave 3C-4A components remain in parent
  assert.match(
    parentSrc,
    /progressState === "ready" &&\s*isEnrolled &&\s*isStageUnlocked &&\s*activeMode === "lesson" &&\s*activeLesson &&\s*\(\s*<LessonPlayerSection/
  );
  assert.match(
    parentSrc,
    /progressState === "ready" &&\s*isEnrolled &&\s*isStageUnlocked &&\s*activeMode === "quiz" &&\s*activeStage &&\s*\(\s*<StageQuizSection/
  );
  assert.match(parentSrc, /\{actionError &&/);
  assert.match(parentSrc, /\{actionSuccess &&/);
  assert.ok(parentSrc.includes('const FALLBACK_VIDEO_SRC = "/api/videos/video1";'));
  assert.match(parentSrc, /<WorkspaceCurriculumSidebar\b/);
  assert.match(parentSrc, /<WorkspaceProgressCard\b/);
});

test("Wave 3C-4B: LessonPlayerSection preserves video attributes, completion gate, tabs, and LessonDiscussionPanel", () => {
  const parentSrc = readRepoFile("components/learning/program-lesson-workspace.js");
  const playerSrc = readRepoFile("components/learning/workspace/lesson-player-section.js");

  assert.match(
    parentSrc,
    /<LessonPlayerSection[\s\S]*fallbackVideoSrc=\{FALLBACK_VIDEO_SRC\}[\s\S]*onSelectLesson=\{handleSelectLesson\}[\s\S]*onCompleteLesson=\{handleCompleteSingleLesson\}[\s\S]*onSelectQuiz=\{handleSelectQuiz\}[\s\S]*onChangeLessonTab=\{setLessonTab\}/
  );

  // Video element and attributes preserved verbatim
  assert.match(
    playerSrc,
    /<video[\s\S]*key=\{activeLesson\.id\}[\s\S]*controls[\s\S]*controlsList="nodownload"[\s\S]*disablePictureInPicture[\s\S]*onContextMenu=\{\(e\) => e\.preventDefault\(\)\}[\s\S]*preload="metadata"[\s\S]*src=\{activeLesson\.videoUrl \|\| fallbackVideoSrc\}/
  );

  // Completion gate: Next & Kerjakan Quiz only rendered when isCurrentLessonCompleted is true
  assert.match(
    playerSrc,
    /\{!isCurrentLessonCompleted \? \([\s\S]*Tandai Sudah Selesai[\s\S]*\) : nextLesson \? \([\s\S]*Next[\s\S]*\) : isStageQuizUnlocked \? \([\s\S]*Kerjakan Quiz/
  );

  // LessonDiscussionPanel props preserved
  assert.match(
    playerSrc,
    /<LessonDiscussionPanel[\s\S]*programId=\{programId\}[\s\S]*lessonId=\{activeLesson\.id\}[\s\S]*lessonTitle=\{activeLesson\.title\}/
  );
});

test("Wave 3C-4B: StageQuizSection preserves quiz validation, draft persistence, retry, stage completion, and child restrictions", () => {
  const parentSrc = readRepoFile("components/learning/program-lesson-workspace.js");
  const quizSrc = readRepoFile("components/learning/workspace/stage-quiz-section.js");

  assert.match(
    parentSrc,
    /<StageQuizSection[\s\S]*onSelectLesson=\{handleSelectLesson\}[\s\S]*onSelectQuizOption=\{handleSelectQuizOption\}[\s\S]*onSubmitQuiz=\{handleSubmitQuiz\}[\s\S]*onRetryQuiz=\{handleRetryQuiz\}[\s\S]*onMarkStageComplete=\{handleMarkStageComplete\}/
  );

  // Parent keeps validation, preventDefault, duplicate-submit guards, and QUIZ_DRAFT persistence
  assert.match(parentSrc, /function handleSubmitQuiz\(event\)[\s\S]*event\.preventDefault\(\)/);
  assert.match(parentSrc, /quizData\.questions\.some\(\(q\) => !quizAnswers\[q\.id\]\)/);
  assert.match(parentSrc, /activityType:\s*"QUIZ_DRAFT"/);
  assert.match(parentSrc, /if \(!details\?\.id \|\| !activeStage\?\.id \|\| !quizData\?\.questions\?\.length \|\| quizSubmitting\) return;/);

  // Child form passes SyntheticEvent directly to parent handler and preserves stage completion gate
  assert.match(quizSrc, /<form onSubmit=\{onSubmitQuiz\}/);
  assert.match(quizSrc, /\{isStageQuizPassed && !isStageCompleted && \(/);
  assert.match(quizSrc, /onClick=\{onRetryQuiz\}/);
  assert.match(quizSrc, /onClick=\{onMarkStageComplete\}/);

  // Both children must be pure controlled components with zero state, effects, or fetch
  const playerSrc = readRepoFile("components/learning/workspace/lesson-player-section.js");
  for (const [name, src] of [
    ["lesson-player-section.js", playerSrc],
    ["stage-quiz-section.js", quizSrc],
  ]) {
    assert.doesNotMatch(src, /\buseState\b/, `${name} must not own useState`);
    assert.doesNotMatch(src, /\buseEffect\b/, `${name} must not own useEffect`);
    assert.doesNotMatch(src, /\bfetch\s*\(/, `${name} must not call fetch directly`);
  }
});
