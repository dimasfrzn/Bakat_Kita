import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { catalogSlugForCurriculumSlug, createSafeLessonContext, selectOwnedCurriculumPrograms, toSafeProgramDto, validateCurriculumSource } from "../lib/elearning/curriculum-contract.js";

function makeCatalogFixture(program, slugOverride) {
  return {
    slug: slugOverride || catalogSlugForCurriculumSlug(program.slug),
    title: program.title,
    category: "Web Development",
    level: "Beginner",
    priceIdr: 199000,
  };
}

const source = JSON.parse(readFileSync(new URL("../data/curriculum/learning_roadmap.json", import.meta.url), "utf8"));

test("curriculum JSON satisfies expected counts and unique IDs", () => {
  const validation = validateCurriculumSource(source);
  assert.equal(validation.valid, true, validation.issues.join("\n"));
  assert.deepEqual(validation.counts, { programs: 10, stages: 50, lessons: 250, quizzes: 50, questions: 250, proposedLessons: 50 });
});

test("safe curriculum DTO exposes quiz overview without question answers", () => {
  const program = source.programs[0];
  const dto = toSafeProgramDto(program, makeCatalogFixture(program));
  assert.equal(dto.stages.length, 5);
  assert.equal(dto.stages.every((stage) => stage.lessons.length === 5), true);
  assert.equal(dto.stages[0].quiz.questionCount, 5);
  assert.equal(Object.hasOwn(dto.stages[0].quiz, "questions"), false);
  assert.equal(JSON.stringify(dto).includes("correct_answer"), false);
  assert.equal(JSON.stringify(dto).includes("unlock_next_stage_on_pass"), false);
  assert.equal(dto.stages.flatMap((stage) => stage.lessons).every((lesson) => lesson.requiredness === "required"), true);
  assert.equal(Object.hasOwn(dto.stages[0].lessons[0], "accessStatus"), false);
});

test("catalog slug crosswalk can supply Program 05 and 09 metadata", () => {
  const aliases = new Map([
    ["uiux-design-fundamentals", "ui-ux-design-fundamentals"],
    ["sql-for-data-analytics", "sql-data-analytics"],
  ]);
  for (const sourceSlug of aliases.keys()) {
    assert.equal(catalogSlugForCurriculumSlug(sourceSlug), aliases.get(sourceSlug));
    const program = source.programs.find((entry) => entry.slug === sourceSlug);
    const catalog = makeCatalogFixture(program, aliases.get(sourceSlug));
    assert.ok(program);
    assert.ok(catalog);
    const dto = toSafeProgramDto(program, catalog);
    assert.equal(dto.sourceSlug, sourceSlug);
    assert.equal(dto.slug, catalog.slug);
  }
});

function makePurchase(userId, programSlug, purchaseId = `${programSlug}-purchase`) {
  return {
    purchaseId,
    userId,
    programSlug,
    paymentStatus: "SUCCESS",
    accessStatus: "ACTIVE",
    program: { slug: programSlug },
    transaction: { userId, status: "SUCCESS" },
  };
}

test("owned curriculum list includes only mapped successful purchases for the active user", () => {
  const htmlProgram = { id: "1", slug: "html-css-fundamentals", sourceSlug: "html-css-fundamentals" };
  const jsProgram = { id: "2", slug: "javascript-programming", sourceSlug: "javascript-programming" };
  const reactProgram = { id: "3", slug: "reactjs-development", sourceSlug: "reactjs-development" };
  const otherUserPurchase = makePurchase("user-b", "reactjs-development");
  const pendingPurchase = { ...makePurchase("user-a", "reactjs-development"), paymentStatus: "PENDING", transaction: { userId: "user-a", status: "PENDING" } };
  const failedPurchase = { ...makePurchase("user-a", "backend-web-development"), paymentStatus: "FAILED", transaction: { userId: "user-a", status: "FAILED" } };
  const legacyPurchase = { ...makePurchase("user-a", "backend-web-development"), userId: null, transaction: { userId: null, status: "SUCCESS" } };
  const purchases = [
    makePurchase("user-a", htmlProgram.slug),
    makePurchase("user-a", jsProgram.slug),
    makePurchase("user-a", reactProgram.slug),
    makePurchase("user-a", "unmapped-program"),
    pendingPurchase,
    failedPurchase,
    legacyPurchase,
    otherUserPurchase,
  ];
  const result = selectOwnedCurriculumPrograms({ userId: "user-a", purchases, programs: [htmlProgram, jsProgram, reactProgram] });
  assert.deepEqual(result.programs, [htmlProgram, jsProgram, reactProgram]);
  assert.equal(result.unmappedPurchaseCount, 1);
  const onePurchase = selectOwnedCurriculumPrograms({ userId: "user-a", purchases: [makePurchase("user-a", htmlProgram.slug)], programs: [htmlProgram, jsProgram, reactProgram] });
  assert.deepEqual(onePurchase.programs, [htmlProgram]);
  const noPurchase = selectOwnedCurriculumPrograms({ userId: "user-a", purchases: [], programs: [htmlProgram, jsProgram, reactProgram] });
  assert.deepEqual(noPurchase.programs, []);
});

test("safe lesson context uses the requested IDs and returns ordered neighbors", () => {
  const program = toSafeProgramDto(source.programs[0], makeCatalogFixture(source.programs[0]));
  const stage = program.stages[0];
  const selected = stage.lessons[2];
  const context = createSafeLessonContext(program, { stageId: stage.id, lessonId: selected.id, lessonOrder: selected.order });
  assert.equal(context.lesson.id, selected.id);
  assert.equal(context.previousLesson.lessonId, stage.lessons[1].id);
  assert.equal(context.nextLesson.lessonId, stage.lessons[3].id);
  assert.equal(createSafeLessonContext(program, { stageId: stage.id, lessonId: selected.id, lessonOrder: 2 }), null);
  assert.equal(createSafeLessonContext(program, { stageId: program.stages[1].id, lessonId: selected.id, lessonOrder: selected.order }), null);
  assert.equal(JSON.stringify(context).includes("correct_answer"), false);
});
