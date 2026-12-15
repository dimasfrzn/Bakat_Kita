import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Wave 3C-1: AdminLearningView keeps all controlled form states, loading flags, and API handlers in parent", () => {
  const parentSrc = readRepoFile("components/admin/admin-learning-view.js");

  for (const stateName of [
    "createForm",
    "infoForm",
    "lessonForm",
    "questionForm",
    "selectedStageIndex",
    "creating",
    "detailLoading",
    "savingInfo",
    "uploadingThumb",
    "savingLesson",
    "savingQuestion",
  ]) {
    assert.match(parentSrc, new RegExp(`\\b${stateName}\\b`), `Parent missing state: ${stateName}`);
  }

  for (const handlerName of [
    "handleCreateProgram",
    "handleUploadThumbnail",
    "handleSaveInfo",
    "handleSaveLesson",
    "handleSaveQuestion",
    "handleDeleteQuestion",
  ]) {
    assert.match(
      parentSrc,
      new RegExp(`async function ${handlerName}\\b`),
      `Parent missing handler: ${handlerName}`
    );
  }

  // API endpoints and target payloads must remain unchanged
  for (const endpoint of [
    "/api/admin/learning",
    "/api/admin/learning/${programId}",
    "/api/admin/learning/${activeProgram.id}",
    "/api/admin/learning/thumbnail",
    'target: "program"',
    'target: "lesson"',
    'target: "quizQuestion"',
  ]) {
    assert.ok(parentSrc.includes(endpoint), `Parent missing API contract: ${endpoint}`);
  }

  // AdminProjectRubricModal must remain preserved in parent
  assert.match(parentSrc, /<AdminProjectRubricModal\b/);
  assert.match(parentSrc, /programId=\{projectModalProgramId\}/);
});

test("Wave 3C-1: parent wires controlled props and callbacks to extracted modal components", () => {
  const parentSrc = readRepoFile("components/admin/admin-learning-view.js");

  // AdminCreateProgramModal wiring
  assert.match(parentSrc, /<AdminCreateProgramModal[\s\S]*open=\{createOpen\}/);
  assert.match(parentSrc, /<AdminCreateProgramModal[\s\S]*form=\{createForm\}/);
  assert.match(parentSrc, /<AdminCreateProgramModal[\s\S]*creating=\{creating\}/);
  assert.match(parentSrc, /<AdminCreateProgramModal[\s\S]*careerPaths=\{careerPaths\}/);
  assert.match(parentSrc, /<AdminCreateProgramModal[\s\S]*onChangeForm=\{setCreateForm\}/);
  assert.match(parentSrc, /<AdminCreateProgramModal[\s\S]*onSubmit=\{handleCreateProgram\}/);

  // AdminCurriculumEditorModal wiring
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*activeProgram=\{activeProgram\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*detailLoading=\{detailLoading\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*detailTab=\{detailTab\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*selectedStageIndex=\{selectedStageIndex\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*currentStage=\{currentStage\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*onChangeTab=\{setDetailTab\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*onSelectStage=\{setSelectedStageIndex\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*infoForm=\{infoForm\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*onChangeInfoForm=\{setInfoForm\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*onUploadThumbnail=\{handleUploadThumbnail\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*onSaveInfo=\{handleSaveInfo\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*lessonForm=\{lessonForm\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*onChangeLessonForm=\{setLessonForm\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*onSaveLesson=\{handleSaveLesson\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*questionForm=\{questionForm\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*onChangeQuestionForm=\{setQuestionForm\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*onSaveQuestion=\{handleSaveQuestion\}/);
  assert.match(parentSrc, /<AdminCurriculumEditorModal[\s\S]*onDeleteQuestion=\{handleDeleteQuestion\}/);
});

test("Wave 3C-1: AdminCurriculumEditorModal wires all three tabs and child components own zero form state", () => {
  const editorSrc = readRepoFile("components/admin/learning/admin-curriculum-editor-modal.js");

  // All 3 tabs wired with controlled state & callbacks
  assert.match(editorSrc, /<ProgramInfoTabForm[\s\S]*infoForm=\{infoForm\}/);
  assert.match(editorSrc, /<ProgramInfoTabForm[\s\S]*onChangeInfoForm=\{onChangeInfoForm\}/);
  assert.match(editorSrc, /<ProgramInfoTabForm[\s\S]*onUploadThumbnail=\{onUploadThumbnail\}/);
  assert.match(editorSrc, /<ProgramInfoTabForm[\s\S]*onSaveInfo=\{onSaveInfo\}/);

  assert.match(editorSrc, /<StageLessonsTab[\s\S]*stage=\{currentStage\}/);
  assert.match(editorSrc, /<StageLessonsTab[\s\S]*lessonForm=\{lessonForm\}/);
  assert.match(editorSrc, /<StageLessonsTab[\s\S]*onChangeLessonForm=\{onChangeLessonForm\}/);
  assert.match(editorSrc, /<StageLessonsTab[\s\S]*onSaveLesson=\{onSaveLesson\}/);

  assert.match(editorSrc, /<StageQuizTab[\s\S]*stage=\{currentStage\}/);
  assert.match(editorSrc, /<StageQuizTab[\s\S]*questionForm=\{questionForm\}/);
  assert.match(editorSrc, /<StageQuizTab[\s\S]*onChangeQuestionForm=\{onChangeQuestionForm\}/);
  assert.match(editorSrc, /<StageQuizTab[\s\S]*onSaveQuestion=\{onSaveQuestion\}/);
  assert.match(editorSrc, /<StageQuizTab[\s\S]*onDeleteQuestion=\{onDeleteQuestion\}/);

  // None of the 5 extracted child components may hold local useState or issue fetch calls
  const childFiles = [
    "components/admin/learning/admin-create-program-modal.js",
    "components/admin/learning/admin-curriculum-editor-modal.js",
    "components/admin/learning/program-info-tab-form.js",
    "components/admin/learning/stage-lessons-tab.js",
    "components/admin/learning/stage-quiz-tab.js",
  ];

  for (const file of childFiles) {
    const src = readRepoFile(file);
    assert.doesNotMatch(src, /\buseState\b/, `${file} must not own local useState`);
    assert.doesNotMatch(src, /\bfetch\s*\(/, `${file} must not call fetch directly`);
  }
});
