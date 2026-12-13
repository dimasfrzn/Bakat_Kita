import { readFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import {
  categoryLabel,
  courseCatalog,
  mockBenefits,
} from "../lib/elearning/course-catalog.js";
import { catalogSlugForCurriculumSlug } from "../lib/elearning/curriculum-contract.js";

const prisma = new PrismaClient();

async function main() {
  // 1. Seed kupon promo default
  await prisma.coupons.upsert({
    where: { code: "MULAI10" },
    update: {
      discount_type: "PERCENT",
      discount_value: 10,
      is_active: true,
    },
    create: {
      code: "MULAI10",
      discount_type: "PERCENT",
      discount_value: 10,
      is_active: true,
    },
  });

  // 2. Petakan career_paths yang sudah ada di DB
  const careerPaths = await prisma.career_paths.findMany({
    select: { id: true, slug: true },
  });
  const careerPathBySlug = new Map(careerPaths.map((cp) => [cp.slug, cp.id]));

  // 3. Seed 10 program dari courseCatalog
  const programIdBySlug = new Map();
  for (const item of courseCatalog) {
    const careerPathId = careerPathBySlug.get(item.pathSlug) ?? null;
    const saved = await prisma.programs.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        description: item.description,
        category: item.category,
        category_label: categoryLabel(item.category),
        price_idr: item.price,
        currency: "IDR",
        image_url: item.image,
        audience: item.audience ?? null,
        skills: item.skills ?? [],
        outcomes: item.outcomes ?? [],
        benefits: mockBenefits,
        career_path_id: careerPathId,
        is_active: true,
      },
      create: {
        slug: item.slug,
        title: item.title,
        description: item.description,
        category: item.category,
        category_label: categoryLabel(item.category),
        price_idr: item.price,
        currency: "IDR",
        image_url: item.image,
        audience: item.audience ?? null,
        skills: item.skills ?? [],
        outcomes: item.outcomes ?? [],
        benefits: mockBenefits,
        career_path_id: careerPathId,
        is_active: true,
      },
    });
    programIdBySlug.set(item.slug, saved.id);
  }

  // 4. Baca dan seed kurikulum lengkap dari learning_roadmap.json
  const roadmapPath = path.join(
    process.cwd(),
    "data",
    "curriculum",
    "learning_roadmap.json"
  );
  const roadmap = JSON.parse(await readFile(roadmapPath, "utf8"));

  let stageCount = 0;
  let lessonCount = 0;
  let quizCount = 0;
  let questionCount = 0;
  let optionCount = 0;

  for (const srcProgram of roadmap.programs) {
    const catalogSlug = catalogSlugForCurriculumSlug(srcProgram.slug);
    const programId = programIdBySlug.get(catalogSlug);
    if (!programId) {
      throw new Error(`Program tidak ditemukan untuk slug: ${catalogSlug}`);
    }

    for (const stage of srcProgram.stages) {
      const requiredStageCode =
        stage.requires_passing_stage !== null &&
        stage.requires_passing_stage !== undefined
          ? srcProgram.stages.find(
              (s) => s.stage_number === stage.requires_passing_stage
            )?.id ?? String(stage.requires_passing_stage)
          : null;

      const savedStage = await prisma.program_stages.upsert({
        where: { stage_code: stage.id },
        update: {
          program_id: programId,
          stage_number: stage.stage_number,
          level: stage.level,
          title: stage.title,
          goal: stage.goal ?? null,
          requires_passing_stage_code: requiredStageCode,
        },
        create: {
          stage_code: stage.id,
          program_id: programId,
          stage_number: stage.stage_number,
          level: stage.level,
          title: stage.title,
          goal: stage.goal ?? null,
          requires_passing_stage_code: requiredStageCode,
        },
      });
      stageCount += 1;

      for (const lesson of stage.modules) {
        await prisma.program_lessons.upsert({
          where: { lesson_code: lesson.id },
          update: {
            stage_id: savedStage.id,
            order_no: lesson.order,
            title: lesson.title,
            description: lesson.description ?? null,
            video_url: "/api/videos/video1",
            is_required: lesson.status === "required",
            content_status: lesson.content_status || "PUBLISHED",
          },
          create: {
            lesson_code: lesson.id,
            stage_id: savedStage.id,
            order_no: lesson.order,
            title: lesson.title,
            description: lesson.description ?? null,
            video_url: "/api/videos/video1",
            is_required: lesson.status === "required",
            content_status: lesson.content_status || "PUBLISHED",
          },
        });
        lessonCount += 1;
      }

      if (stage.quiz) {
        const savedQuiz = await prisma.program_quizzes.upsert({
          where: { quiz_code: stage.quiz.id },
          update: {
            stage_id: savedStage.id,
            title: stage.quiz.title,
            description: stage.quiz.description ?? null,
            passing_score: stage.quiz.passing_score ?? 75,
            unlock_next_stage_on_pass:
              stage.quiz.unlock_next_stage_on_pass ?? true,
          },
          create: {
            quiz_code: stage.quiz.id,
            stage_id: savedStage.id,
            title: stage.quiz.title,
            description: stage.quiz.description ?? null,
            passing_score: stage.quiz.passing_score ?? 75,
            unlock_next_stage_on_pass:
              stage.quiz.unlock_next_stage_on_pass ?? true,
          },
        });
        quizCount += 1;

        for (let qIdx = 0; qIdx < stage.quiz.questions.length; qIdx += 1) {
          const q = stage.quiz.questions[qIdx];
          const savedQuestion = await prisma.program_quiz_questions.upsert({
            where: { question_code: q.id },
            update: {
              quiz_id: savedQuiz.id,
              order_no: qIdx + 1,
              question_text: q.question,
              correct_option_key: q.correct_answer,
            },
            create: {
              question_code: q.id,
              quiz_id: savedQuiz.id,
              order_no: qIdx + 1,
              question_text: q.question,
              correct_option_key: q.correct_answer,
            },
          });
          questionCount += 1;

          for (const opt of q.options) {
            await prisma.program_quiz_options.upsert({
              where: {
                question_id_option_key: {
                  question_id: savedQuestion.id,
                  option_key: opt.key,
                },
              },
              update: {
                option_text: opt.text,
              },
              create: {
                question_id: savedQuestion.id,
                option_key: opt.key,
                option_text: opt.text,
              },
            });
            optionCount += 1;
          }
        }
      }
    }
  }

  console.log(
    `Seeding selesai: ${programIdBySlug.size} programs, ${stageCount} stages, ${lessonCount} lessons, ${quizCount} quizzes, ${questionCount} questions, ${optionCount} options, 1 coupon (MULAI10).`
  );
}

main()
  .catch((error) => {
    console.error("Seeding gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
