import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { courseCatalog } from "./course-catalog.js";
import { catalogSlugForCurriculumSlug, createSafeLessonContext, toSafeProgramDto, validateCurriculumSource } from "./curriculum-contract.js";

const SHARED_VIDEO = Object.freeze({ url: "/api/videos/video1", label: "Video demo bersama", sourceType: "shared-demo" });
const LESSON_VIDEO_OVERRIDES = Object.freeze({});

function resolveLessonVideo(lessonId) {
  return LESSON_VIDEO_OVERRIDES[lessonId] || SHARED_VIDEO;
}

async function loadValidatedSource() {
  const filePath = path.join(process.cwd(), "data", "curriculum", "learning_roadmap.json");
  let source;
  try {
    source = JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    throw new Error(`Curriculum JSON could not be read: ${error.message}`);
  }
  const validation = validateCurriculumSource(source);
  if (!validation.valid) throw new Error(`Curriculum JSON contract failed: ${validation.issues.join(" ")}`);
  return source;
}

function catalogFor(program) {
  const catalogSlug = catalogSlugForCurriculumSlug(program.slug);
  return courseCatalog.find((entry) => entry.slug === catalogSlug) || null;
}

export async function getCurriculumProgram(programSlug) {
  if (typeof programSlug !== "string" || !programSlug) return null;
  const source = await loadValidatedSource();
  const sourceProgram = source.programs.find((program) => program.slug === programSlug || catalogSlugForCurriculumSlug(program.slug) === programSlug);
  if (!sourceProgram) return null;
  return toSafeProgramDto(sourceProgram, catalogFor(sourceProgram));
}

export async function getCurriculumLessonContext({ programSlug, stageId, lessonId, lessonOrder }) {
  if (!programSlug || !stageId || !lessonId) return null;
  const dto = await getCurriculumProgram(programSlug);
  if (!dto) return null;
  const context = createSafeLessonContext(dto, { stageId, lessonId, lessonOrder });
  return context ? { ...context, video: resolveLessonVideo(context.lesson.id) } : null;
}

function findStage(source, programSlug, stageId) {
  const program = source.programs.find((entry) => entry.slug === programSlug || catalogSlugForCurriculumSlug(entry.slug) === programSlug);
  const stage = program?.stages.find((entry) => entry.id === stageId);
  return { program, stage };
}

function publicQuiz(quiz) {
  if (!quiz || !Array.isArray(quiz.questions) || !Number.isFinite(quiz.passing_score)
    || quiz.passing_score < 0 || quiz.passing_score > 100
    || quiz.questions.some((question) => !Array.isArray(question.options) || !question.options.length
      || !question.options.every((option) => typeof option?.key === "string" && typeof option.text === "string"))) {
    throw new Error("Quiz configuration is invalid.");
  }
  return {
    id: quiz.id,
    title: quiz.title,
    description: quiz.description || "",
    passingScore: quiz.passing_score,
    questions: quiz.questions.map((question) => ({
      id: question.id,
      question: question.question,
      options: question.options.map((option) => ({ key: option.key, text: option.text })),
    })),
  };
}

export async function getCurriculumStageQuiz(programSlug, stageId) {
  const source = await loadValidatedSource();
  const { stage } = findStage(source, programSlug, stageId);
  if (!stage) return null;
  return publicQuiz(stage.quiz);
}

export async function scoreCurriculumStageQuiz({ programSlug, stageId, quizId, answers }) {
  if (!Array.isArray(answers)) throw new Error("Quiz answers are invalid.");
  const source = await loadValidatedSource();
  const { stage } = findStage(source, programSlug, stageId);
  if (!stage || stage.quiz?.id !== quizId) return null;
  const quiz = publicQuiz(stage.quiz);
  if (answers.length !== quiz.questions.length) throw new Error("All quiz questions must be answered.");

  const answerMap = new Map();
  for (const answer of answers) {
    if (!answer || typeof answer.questionId !== "string" || typeof answer.option !== "string"
      || answerMap.has(answer.questionId)) throw new Error("Quiz answers are invalid.");
    answerMap.set(answer.questionId, answer.option);
  }
  if (quiz.questions.some((question) => !answerMap.has(question.id)
    || !question.options.some((option) => option.key === answerMap.get(question.id)))) {
    throw new Error("Quiz answers are incomplete or invalid.");
  }

  const correctCount = stage.quiz.questions.reduce((count, question) => (
    count + (answerMap.get(question.id) === question.correct_answer ? 1 : 0)
  ), 0);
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
