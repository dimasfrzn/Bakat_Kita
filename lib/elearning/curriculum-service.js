import "server-only";

import prisma from "@/lib/db/prisma";
import {
  catalogSlugForCurriculumSlug,
  createSafeLessonContext,
} from "./curriculum-contract.js";

const DEFAULT_VIDEO = Object.freeze({
  url: "/api/videos/video1",
  label: "Video demo bersama",
  sourceType: "shared-demo",
});

function candidateSlugs(programSlug) {
  const normalized = catalogSlugForCurriculumSlug(programSlug);
  return normalized === programSlug ? [programSlug] : [programSlug, normalized];
}

function toProgramDtoFromDb(dbProgram) {
  return {
    id: String(dbProgram.id),
    sourceSlug: dbProgram.slug,
    slug: dbProgram.slug,
    name: dbProgram.title,
    description: dbProgram.description,
    category: dbProgram.category,
    careerPath: {
      name: dbProgram.career_paths?.name || dbProgram.category_label,
      slug: dbProgram.career_paths?.slug || dbProgram.category,
    },
    catalog: {
      price: dbProgram.price_idr,
      skills: Array.isArray(dbProgram.skills) ? dbProgram.skills : [],
      contentIsIllustrative: false,
    },
    stages: dbProgram.program_stages.map((stage) => ({
      id: stage.stage_code,
      number: stage.stage_number,
      level: stage.level,
      title: stage.title,
      goal: stage.goal || "",
      lessons: stage.program_lessons.map((lesson) => ({
        id: lesson.lesson_code,
        order: lesson.order_no,
        type: "material",
        title: lesson.title,
        description: lesson.description || "",
        requiredness: lesson.is_required ? "required" : "optional",
        contentStatus:
          lesson.content_status === "PROPOSED" ? "PROPOSED" : null,
      })),
      quiz: stage.program_quiz
        ? {
            id: stage.program_quiz.quiz_code,
            title: stage.program_quiz.title,
            description: stage.program_quiz.description || "",
            questionCount: stage.program_quiz._count?.questions ?? 0,
            passingScore: stage.program_quiz.passing_score,
            accessStatus: "UNAVAILABLE",
          }
        : null,
    })),
  };
}

async function findStageWithQuiz(programSlug, stageId, includeAnswerKey = false) {
  if (typeof programSlug !== "string" || !programSlug || !stageId) return null;
  return prisma.program_stages.findFirst({
    where: {
      stage_code: stageId,
      programs: {
        slug: { in: candidateSlugs(programSlug) },
        is_active: true,
      },
    },
    include: {
      program_quiz: {
        include: {
          questions: {
            orderBy: { order_no: "asc" },
            select: {
              question_code: true,
              question_text: true,
              ...(includeAnswerKey ? { correct_option_key: true } : {}),
              options: {
                orderBy: { option_key: "asc" },
                select: {
                  option_key: true,
                  option_text: true,
                },
              },
            },
          },
        },
      },
    },
  });
}

function toPublicQuiz(quiz) {
  if (
    !quiz ||
    !Array.isArray(quiz.questions) ||
    !Number.isFinite(quiz.passing_score) ||
    quiz.passing_score < 0 ||
    quiz.passing_score > 100 ||
    quiz.questions.some(
      (q) =>
        !Array.isArray(q.options) ||
        !q.options.length ||
        q.options.some(
          (opt) =>
            typeof opt?.option_key !== "string" ||
            typeof opt?.option_text !== "string"
        )
    )
  ) {
    throw new Error("Quiz configuration is invalid.");
  }

  return {
    id: quiz.quiz_code,
    title: quiz.title,
    description: quiz.description || "",
    passingScore: quiz.passing_score,
    questions: quiz.questions.map((q) => ({
      id: q.question_code,
      question: q.question_text,
      options: q.options.map((opt) => ({
        key: opt.option_key,
        text: opt.option_text,
      })),
    })),
  };
}

/**
 * Mengambil DTO program beserta daftar stage, lesson, dan ringkasan kuis dari MySQL.
 */
export async function getCurriculumProgram(programSlug) {
  if (typeof programSlug !== "string" || !programSlug) return null;

  const dbProgram = await prisma.programs.findFirst({
    where: {
      slug: { in: candidateSlugs(programSlug) },
      is_active: true,
    },
    include: {
      career_paths: {
        select: { name: true, slug: true },
      },
      program_stages: {
        orderBy: { stage_number: "asc" },
        include: {
          program_lessons: {
            orderBy: { order_no: "asc" },
          },
          program_quiz: {
            include: {
              _count: {
                select: { questions: true },
              },
            },
          },
        },
      },
    },
  });

  if (!dbProgram) return null;
  return toProgramDtoFromDb(dbProgram);
}

/**
 * Mengambil konteks lesson aktif beserta video URL dan navigasi lesson sebelum/sesudahnya.
 */
export async function getCurriculumLessonContext({
  programSlug,
  stageId,
  lessonId,
  lessonOrder,
}) {
  if (!programSlug || !stageId || !lessonId) return null;
  const dto = await getCurriculumProgram(programSlug);
  if (!dto) return null;

  const context = createSafeLessonContext(dto, {
    stageId,
    lessonId,
    lessonOrder,
  });
  if (!context) return null;

  const dbLesson = await prisma.program_lessons.findUnique({
    where: { lesson_code: context.lesson.id },
    select: { video_url: true },
  });

  const video = dbLesson?.video_url
    ? {
        url: dbLesson.video_url,
        label:
          dbLesson.video_url === DEFAULT_VIDEO.url
            ? DEFAULT_VIDEO.label
            : "Video pembelajaran",
        sourceType:
          dbLesson.video_url === DEFAULT_VIDEO.url
            ? DEFAULT_VIDEO.sourceType
            : "database",
      }
    : DEFAULT_VIDEO;

  return { ...context, video };
}

/**
 * Mengambil soal kuis stage tanpa menyertakan kunci jawaban.
 */
export async function getCurriculumStageQuiz(programSlug, stageId) {
  const stage = await findStageWithQuiz(programSlug, stageId, false);
  if (!stage?.program_quiz) return null;
  return toPublicQuiz(stage.program_quiz);
}

/**
 * Menilai jawaban kuis stage berdasarkan kunci jawaban di database.
 */
export async function scoreCurriculumStageQuiz({
  programSlug,
  stageId,
  quizId,
  answers,
}) {
  if (!Array.isArray(answers)) throw new Error("Quiz answers are invalid.");

  const stage = await findStageWithQuiz(programSlug, stageId, true);
  if (!stage?.program_quiz || stage.program_quiz.quiz_code !== quizId) {
    return null;
  }

  const rawQuiz = stage.program_quiz;
  const quiz = toPublicQuiz(rawQuiz);
  if (answers.length !== quiz.questions.length) {
    throw new Error("All quiz questions must be answered.");
  }

  const answerMap = new Map();
  for (const answer of answers) {
    if (
      !answer ||
      typeof answer.questionId !== "string" ||
      typeof answer.option !== "string" ||
      answerMap.has(answer.questionId)
    ) {
      throw new Error("Quiz answers are invalid.");
    }
    answerMap.set(answer.questionId, answer.option);
  }

  if (
    quiz.questions.some(
      (question) =>
        !answerMap.has(question.id) ||
        !question.options.some(
          (option) => option.key === answerMap.get(question.id)
        )
    )
  ) {
    throw new Error("Quiz answers are incomplete or invalid.");
  }

  const correctCount = rawQuiz.questions.reduce(
    (count, question) =>
      count +
      (answerMap.get(question.question_code) === question.correct_option_key
        ? 1
        : 0),
    0
  );
  const score = Math.round((correctCount / quiz.questions.length) * 100);

  return {
    quizId: quiz.id,
    score,
    passingScore: quiz.passingScore,
    passed: score >= quiz.passingScore,
    totalQuestions: quiz.questions.length,
    correctCount,
  };
}
