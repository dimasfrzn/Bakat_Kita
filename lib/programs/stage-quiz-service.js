import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { query } from "@/lib/db/query";
import { catalogSlugForCurriculumSlug } from "@/lib/elearning/curriculum-contract";

export const QUIZ_PASSING_SCORE = 75;

let cachedRoadmap = null;

async function loadRoadmapData() {
  if (cachedRoadmap) return cachedRoadmap;
  const filePath = path.join(process.cwd(), "data", "curriculum", "learning_roadmap.json");
  const raw = await readFile(filePath, "utf8");
  cachedRoadmap = JSON.parse(raw);
  return cachedRoadmap;
}

function findProgramInRoadmap(roadmap, programSlug) {
  const programs = Array.isArray(roadmap?.programs) ? roadmap.programs : [];
  return (
    programs.find(
      (item) =>
        item.slug === programSlug ||
        catalogSlugForCurriculumSlug(item.slug) === programSlug
    ) || null
  );
}

async function loadStageQuizFromDb(programSlug, stageNumber) {
  const quizRows = await query(
    `SELECT pq.id AS quiz_id, pq.quiz_code, pq.title AS quiz_title, pq.passing_score,
            ps.title AS stage_title
     FROM program_quizzes pq
     JOIN program_stages ps ON ps.id = pq.stage_id
     JOIN programs p ON p.id = ps.program_id
     WHERE p.slug = ? AND ps.stage_number = ?
     LIMIT 1`,
    [programSlug, Number(stageNumber)]
  );
  if (!quizRows.length) return null;

  const quizRow = quizRows[0];
  const questionRows = await query(
    `SELECT pqq.id AS question_id, pqq.question_code, pqq.order_no,
            pqq.question_text, pqq.correct_option_key, pqq.explanation
     FROM program_quiz_questions pqq
     WHERE pqq.quiz_id = ? AND COALESCE(pqq.is_active, 1) = 1
     ORDER BY pqq.order_no ASC, pqq.id ASC`,
    [quizRow.quiz_id]
  );
  if (!questionRows.length) return null;

  const qIds = questionRows.map((q) => q.question_id);
  const ph = qIds.map(() => "?").join(",");
  const optionRows = await query(
    `SELECT question_id, option_key, option_text
     FROM program_quiz_options
     WHERE question_id IN (${ph})
     ORDER BY question_id ASC, option_key ASC, id ASC`,
    qIds
  );

  const optsByQid = new Map();
  for (const opt of optionRows) {
    const qid = String(opt.question_id);
    if (!optsByQid.has(qid)) optsByQid.set(qid, []);
    optsByQid.get(qid).push({
      key: String(opt.option_key),
      text: opt.option_text,
    });
  }

  return {
    id: quizRow.quiz_code || `quiz-${programSlug}-stage-${stageNumber}`,
    title: quizRow.quiz_title || `Quiz Topik ${stageNumber}: ${quizRow.stage_title}`,
    stageTitle: quizRow.stage_title,
    passingScore: Number(quizRow.passing_score ?? QUIZ_PASSING_SCORE),
    questions: questionRows.map((q, idx) => ({
      id: String(q.question_code || `q-${stageNumber}-${idx + 1}`),
      order: Number(q.order_no ?? idx + 1),
      question: q.question_text,
      options: optsByQid.get(String(q.question_id)) || [],
      correctAnswer: String(q.correct_option_key || ""),
      explanation: q.explanation || "",
    })),
  };
}

/**
 * Returns the quiz configuration and public questions (without answer keys)
 * for a given program slug and stage number (DB first, fallback to JSON).
 */
export async function getPublicStageQuiz(programSlug, stageNumber) {
  const dbQuiz = await loadStageQuizFromDb(programSlug, stageNumber);
  if (dbQuiz) {
    return {
      id: dbQuiz.id,
      title: dbQuiz.title,
      passingScore: dbQuiz.passingScore,
      questionCount: dbQuiz.questions.length,
      questions: dbQuiz.questions.map((q) => ({
        id: q.id,
        order: q.order,
        question: q.question,
        options: q.options,
      })),
    };
  }

  const roadmap = await loadRoadmapData();
  const program = findProgramInRoadmap(roadmap, programSlug);
  if (!program) return null;

  const stage = (program.stages || []).find(
    (s) => Number(s.stage_number) === Number(stageNumber)
  );
  if (!stage?.quiz?.questions?.length) return null;

  return {
    id: stage.quiz.id || `quiz-${program.slug}-stage-${stageNumber}`,
    title: stage.quiz.title || `Quiz Topik ${stageNumber}: ${stage.title}`,
    passingScore: QUIZ_PASSING_SCORE,
    questionCount: stage.quiz.questions.length,
    questions: stage.quiz.questions.map((q, index) => ({
      id: String(q.id || `q-${stageNumber}-${index + 1}`),
      order: index + 1,
      question: q.question,
      options: Array.isArray(q.options) ? q.options : [],
    })),
  };
}

/**
 * Grades a participant's quiz answers on the server and returns a full evaluation
 * including per-question correctness, correct answer, and explanation.
 */
export async function gradeStageQuizSubmission(programSlug, stageNumber, submittedAnswers = {}) {
  const dbQuiz = await loadStageQuizFromDb(programSlug, stageNumber);

  let quizTitle = "";
  let stageTitle = "";
  let passingScore = QUIZ_PASSING_SCORE;
  let questions = null;

  if (dbQuiz) {
    quizTitle = dbQuiz.title;
    stageTitle = dbQuiz.stageTitle;
    passingScore = dbQuiz.passingScore;
    questions = dbQuiz.questions.map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options,
      correct_answer: q.correctAnswer,
      explanation: q.explanation,
    }));
  } else {
    const roadmap = await loadRoadmapData();
    const program = findProgramInRoadmap(roadmap, programSlug);
    if (!program) return null;

    const stage = (program.stages || []).find(
      (s) => Number(s.stage_number) === Number(stageNumber)
    );
    if (!Array.isArray(stage?.quiz?.questions) || !stage.quiz.questions.length) return null;
    quizTitle = stage.quiz.title || `Quiz Topik ${stageNumber}: ${stage.title}`;
    stageTitle = stage.title;
    questions = stage.quiz.questions;
  }

  let correctCount = 0;
  const items = questions.map((q, index) => {
    const qId = String(q.id || `q-${stageNumber}-${index + 1}`);
    const options = Array.isArray(q.options) ? q.options : [];
    const selectedOption =
      typeof submittedAnswers?.[qId] === "string" ? submittedAnswers[qId] : null;
    const correctOption = String(q.correct_answer ?? "");
    const isCorrect = selectedOption !== null && selectedOption === correctOption;
    if (isCorrect) correctCount += 1;

    const findOptionText = (key) => {
      if (!key) return null;
      const found = options.find((o) =>
        typeof o === "string" ? o === key : String(o.key) === key
      );
      if (!found) return key;
      return typeof found === "string" ? found : `${found.key}. ${found.text}`;
    };

    const selectedText = findOptionText(selectedOption);
    const correctText = findOptionText(correctOption);

    const explanation =
      typeof q.explanation === "string" && q.explanation.trim()
        ? q.explanation.trim()
        : `Jawaban yang tepat adalah "${correctText}" karena sesuai dengan konsep utama pada topik ${stageTitle}.`;

    return {
      questionId: qId,
      questionCode: qId,
      order: index + 1,
      question: q.question,
      questionText: q.question,
      options: options.map((o) =>
        typeof o === "string"
          ? { key: o, text: o }
          : { key: String(o.key), text: String(o.text ?? "") }
      ),
      selectedOption,
      selectedText,
      correctOption,
      correctOptionKey: correctOption,
      correctText,
      isCorrect,
      explanation,
    };
  });

  const totalQuestions = questions.length;
  const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passed = score >= passingScore;

  return {
    quizTitle,
    passingScore,
    totalQuestions,
    correctCount,
    wrongCount: totalQuestions - correctCount,
    score,
    passed,
    submittedAt: new Date().toISOString(),
    items,
  };
}
