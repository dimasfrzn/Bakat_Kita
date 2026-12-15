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

test("Wave 3C-4A: ProgramLessonWorkspace preserves exact hook counts, effect deps, and API calls", () => {
  const parentSrc = readRepoFile("components/learning/program-lesson-workspace.js");

  assert.equal(countMatches(parentSrc, /\buseState\s*\(/g), 16, "Parent must retain 16 useState hooks");
  assert.equal(countMatches(parentSrc, /\buseRef\s*\(/g), 1, "Parent must retain 1 useRef hook");
  assert.equal(countMatches(parentSrc, /\buseMemo\s*\(/g), 6, "Parent must retain 6 useMemo hooks");
  assert.equal(countMatches(parentSrc, /\buseCallback\s*\(/g), 0, "Parent must retain 0 useCallback hooks");
  assert.equal(countMatches(parentSrc, /\buseEffect\s*\(/g), 4, "Parent must retain 4 useEffect hooks");

  // Exact dependency arrays of all 4 effects must remain untouched
  assert.ok(parentSrc.includes("}, [details?.slug]);"), "Effect #1 deps changed");
  assert.ok(
    parentSrc.includes("}, [programId, requestedLessonId, requestedStageId]);"),
    "Effect #2 deps changed"
  );
  assert.ok(
    parentSrc.includes(
      "}, [activeLesson?.id, activeMode, activeStage?.id, details?.id, isEnrolled, isStageUnlocked, progressState]);"
    ),
    "Effect #3 deps changed"
  );
  assert.ok(
    parentSrc.includes(
      "}, [activeMode, activeStage?.id, programId, isEnrolled, isStageUnlocked, progressState]);"
    ),
    "Effect #4 deps changed"
  );

  // All API interactions remain in parent
  for (const endpointFragment of [
    "/progress",
    "/learning-state",
    "/quiz",
    "/complete",
  ]) {
    assert.ok(parentSrc.includes(endpointFragment), `Parent missing API call: ${endpointFragment}`);
  }
});

test("Wave 3C-4A: parent keeps <aside> wrapper and wires controlled props/callbacks to Sidebar & Progress Card", () => {
  const parentSrc = readRepoFile("components/learning/program-lesson-workspace.js");

  assert.match(parentSrc, /<aside className="space-y-4">[\s\S]*<WorkspaceCurriculumSidebar[\s\S]*<WorkspaceProgressCard[\s\S]*<\/aside>/);

  // stageStateMap, completedIds, unlockedIds passed directly without transformation
  assert.match(
    parentSrc,
    /<WorkspaceCurriculumSidebar[\s\S]*modules=\{modules\}[\s\S]*stageStateMap=\{stageStateMap\}[\s\S]*openStageIds=\{openStageIds\}[\s\S]*completedIds=\{completedIds\}[\s\S]*unlockedIds=\{unlockedIds\}[\s\S]*onSelectLesson=\{handleSelectLesson\}[\s\S]*onSelectQuiz=\{handleSelectQuiz\}/
  );

  // Accordion functional update preserved in parent onToggleStage
  assert.match(
    parentSrc,
    /onToggleStage=\{\(stageId, isExpanded\) =>[\s\S]*setOpenStageIds\(\(prev\) => \(\{[\s\S]*\.\.\.prev,[\s\S]*\[stageId\]: !isExpanded[\s\S]*\}\)\)/
  );

  assert.match(
    parentSrc,
    /<WorkspaceProgressCard[\s\S]*progressPct=\{progressPct\}[\s\S]*completedCount=\{completedCount\}[\s\S]*totalMaterials=\{totalMaterials\}[\s\S]*hasCompletionCertificate=\{hasCompletionCertificate\}[\s\S]*hasAchievementCertificate=\{hasAchievementCertificate\}/
  );
});

test("Wave 3C-4A: extracted sidebar components are pure controlled presentational and preserve accordion, project, and certificate UI", () => {
  const sidebarSrc = readRepoFile("components/learning/workspace/workspace-curriculum-sidebar.js");
  const progressSrc = readRepoFile("components/learning/workspace/workspace-progress-card.js");

  for (const [name, src] of [
    ["workspace-curriculum-sidebar.js", sidebarSrc],
    ["workspace-progress-card.js", progressSrc],
  ]) {
    assert.doesNotMatch(src, /\buseState\b/, `${name} must not own useState`);
    assert.doesNotMatch(src, /\buseEffect\b/, `${name} must not own useEffect`);
    assert.doesNotMatch(src, /\bfetch\s*\(/, `${name} must not call fetch directly`);
  }

  // Exact expanded formula preserved
  assert.ok(
    sidebarSrc.includes("openStageIds[mod.id] !== undefined ? Boolean(openStageIds[mod.id]) : isActiveStage"),
    "Accordion expanded formula must match original"
  );

  // Final Project link & status preserved in Curriculum Sidebar
  assert.match(sidebarSrc, /Tahap Akhir · Final Project/);
  assert.match(sidebarSrc, /\/submissions\?program=\$\{encodeURIComponent\(programSlug\)\}/);
  assert.match(sidebarSrc, /Lanjut ke Final Project/);

  // Progress & certificate CTA preserved in Progress Card
  assert.match(progressSrc, /Progres Program/);
  assert.match(progressSrc, /href="\/achievements"/);
  assert.match(progressSrc, /Lihat Sertifikat Saya/);
});
