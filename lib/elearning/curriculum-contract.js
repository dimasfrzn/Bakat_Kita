export const CURRICULUM_CATALOG_SLUG_ALIASES = Object.freeze({
  "uiux-design-fundamentals": "ui-ux-design-fundamentals",
  "sql-for-data-analytics": "sql-data-analytics",
});

export function catalogSlugForCurriculumSlug(sourceSlug) {
  return CURRICULUM_CATALOG_SLUG_ALIASES[sourceSlug] || sourceSlug;
}

export function validateCurriculumSource(source) {
  const issues = [];
  if (!source || !Array.isArray(source.programs)) {
    return { valid: false, issues: ["Root curriculum must contain a programs array."], counts: null };
  }

  const ids = new Set();
  const addId = (entity, location) => {
    const id = entity?.id;
    if (!(typeof id === "string" && id.trim()) && !(typeof id === "number" && Number.isInteger(id) && id > 0)) {
      issues.push(`${location} has no valid ID.`);
    } else if (ids.has(String(id))) issues.push(`Duplicate curriculum ID: ${id}.`);
    else ids.add(String(id));
  };

  let stageCount = 0;
  let lessonCount = 0;
  let quizCount = 0;
  let questionCount = 0;
  let proposedLessonCount = 0;

  source.programs.forEach((program, programIndex) => {
    const programLocation = `programs[${programIndex}]`;
    addId(program, programLocation);
    if (!program.slug || !program.name || !Array.isArray(program.stages) || program.stages.length !== 5) {
      issues.push(`${programLocation} must have a slug, name, and exactly five stages.`);
    }

    (program.stages || []).forEach((stage, stageIndex) => {
      const stageLocation = `${programLocation}.stages[${stageIndex}]`;
      stageCount += 1;
      addId(stage, stageLocation);
      if (!Array.isArray(stage.modules) || stage.modules.length !== 5) {
        issues.push(`${stageLocation} must have exactly five lessons.`);
      }
      (stage.modules || []).forEach((lesson, lessonIndex) => {
        lessonCount += 1;
        addId(lesson, `${stageLocation}.modules[${lessonIndex}]`);
        if (!lesson.title || typeof lesson.description !== "string" || !Number.isInteger(lesson.order)) {
          issues.push(`${stageLocation}.modules[${lessonIndex}] is missing lesson metadata.`);
        }
        if (lesson.status !== "required") issues.push(`${stageLocation}.modules[${lessonIndex}] must keep requiredness status "required".`);
        if (lesson.content_status === "PROPOSED") proposedLessonCount += 1;
      });

      const quiz = stage.quiz;
      if (!quiz || !Array.isArray(quiz.questions)) {
        issues.push(`${stageLocation} must have a separate stage.quiz with questions.`);
        return;
      }
      quizCount += 1;
      addId(quiz, `${stageLocation}.quiz`);
      if (quiz.questions.length !== 5) issues.push(`${stageLocation}.quiz must have five questions.`);
      quiz.questions.forEach((question, questionIndex) => {
        questionCount += 1;
        addId(question, `${stageLocation}.quiz.questions[${questionIndex}]`);
        if (!Array.isArray(question.options) || !Object.hasOwn(question, "correct_answer")) {
          issues.push(`${stageLocation}.quiz.questions[${questionIndex}] is missing options or answer key.`);
        }
      });
    });
  });

  const counts = {
    programs: source.programs.length,
    stages: stageCount,
    lessons: lessonCount,
    quizzes: quizCount,
    questions: questionCount,
    proposedLessons: proposedLessonCount,
  };
  if (counts.programs !== 10 || counts.stages !== 50 || counts.lessons !== 250 || counts.quizzes !== 50 || counts.questions !== 250 || counts.proposedLessons !== 50) {
    issues.push("Curriculum counts do not match the 10/50/250/50/250 contract.");
  }
  return { valid: issues.length === 0, issues, counts };
}

export function toSafeProgramDto(program, catalogEntry) {
  if (!catalogEntry) throw new Error(`No catalog entry for curriculum program ${program.slug}.`);
  return {
    id: String(program.id),
    sourceSlug: program.slug,
    slug: catalogEntry.slug,
    name: program.name,
    description: program.description,
    category: catalogEntry.category,
    careerPath: { name: catalogEntry.pathName, slug: catalogEntry.pathSlug },
    catalog: {
      price: catalogEntry.price,
      skills: Array.isArray(catalogEntry.skills) ? catalogEntry.skills : [],
      contentIsIllustrative: Boolean(catalogEntry.contentIsIllustrative),
    },
    stages: program.stages.map((stage) => ({
      id: stage.id,
      number: stage.stage_number,
      level: stage.level,
      title: stage.title,
      goal: stage.goal,
      lessons: stage.modules.map((lesson) => ({
        id: lesson.id,
        order: lesson.order,
        type: lesson.type || null,
        title: lesson.title,
        description: lesson.description,
        requiredness: lesson.status,
        contentStatus: lesson.content_status || null,
      })),
      quiz: {
        id: stage.quiz.id,
        title: stage.quiz.title,
        description: stage.quiz.description,
        questionCount: stage.quiz.questions.length,
        passingScore: stage.quiz.passing_score,
        accessStatus: "UNAVAILABLE",
      },
    })),
  };
}

export function createSafeLessonContext(program, { stageId, lessonId, lessonOrder }) {
  if (!program || !stageId || !lessonId || !Array.isArray(program.stages)) return null;
  const stage = program.stages.find((entry) => entry.id === stageId);
  const lesson = stage?.lessons.find((entry) => entry.id === lessonId);
  if (!stage || !lesson || (lessonOrder != null && Number(lessonOrder) !== lesson.order)) return null;
  const orderedLessons = program.stages.flatMap((item) => item.lessons.map((entry) => ({ stage: item, lesson: entry })));
  const lessonIndex = orderedLessons.findIndex((entry) => entry.lesson.id === lesson.id);
  const toNeighbor = (entry) => entry ? {
    stageId: entry.stage.id,
    stageNumber: entry.stage.number,
    lessonId: entry.lesson.id,
    lessonOrder: entry.lesson.order,
    title: entry.lesson.title,
  } : null;
  return {
    programId: program.id,
    programName: program.name,
    programSlug: program.slug,
    stageId: stage.id,
    stageTitle: stage.title,
    stageNumber: stage.number,
    lesson,
    stageLessons: stage.lessons.map((entry) => ({
      id: entry.id,
      order: entry.order,
      title: entry.title,
      contentStatus: entry.contentStatus,
      requiredness: entry.requiredness,
    })),
    quiz: stage.quiz ? {
      id: stage.quiz.id,
      title: stage.quiz.title,
      questionCount: stage.quiz.questionCount,
      passingScore: stage.quiz.passingScore,
    } : null,
    previousLesson: toNeighbor(orderedLessons[lessonIndex - 1]),
    nextLesson: toNeighbor(orderedLessons[lessonIndex + 1]),
  };
}

export function selectOwnedCurriculumPrograms({ userId, purchases, programs }) {
  const curriculumBySlug = new Map();
  for (const program of programs || []) {
    if (program?.slug) curriculumBySlug.set(program.slug, program);
    if (program?.sourceSlug) curriculumBySlug.set(program.sourceSlug, program);
  }

  const selected = [];
  const seen = new Set();
  let unmappedPurchaseCount = 0;
  for (const purchase of purchases || []) {
    const valid = purchase?.userId === userId
      && typeof purchase.purchaseId === "string"
      && typeof purchase.programSlug === "string"
      && purchase.paymentStatus === "SUCCESS"
      && purchase.accessStatus === "ACTIVE"
      && purchase.transaction?.status === "SUCCESS"
      && purchase.transaction?.userId === userId
      && purchase.program?.slug === purchase.programSlug;
    if (!valid) continue;

    const program = curriculumBySlug.get(purchase.programSlug);
    if (!program) {
      unmappedPurchaseCount += 1;
      continue;
    }
    if (!seen.has(program.slug)) {
      seen.add(program.slug);
      selected.push(program);
    }
  }
  return { programs: selected, unmappedPurchaseCount };
}
