import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";
import {
  getGapPercentage,
  getLevelLabel,
  getLevelLabelForScore,
  getSkillGap,
  getTargetScoreForLevel,
} from "@/lib/skill-assessment/rules";

const fail = (message, status) => NextResponse.json({ success: false, message }, { status });

function matchProgramForSkill(skillName, activePrograms = []) {
  if (!activePrograms.length) return null;
  const needle = String(skillName || "").trim().toLowerCase();
  if (needle) {
    const bySkillOrTitle = activePrograms.find((prog) => {
      const skillsText = Array.isArray(prog.skills)
        ? prog.skills.join(" ").toLowerCase()
        : String(prog.skills || "").toLowerCase();
      return (
        skillsText.includes(needle) ||
        String(prog.title || "").toLowerCase().includes(needle)
      );
    });
    if (bySkillOrTitle) {
      return { id: bySkillOrTitle.id, slug: bySkillOrTitle.slug, title: bySkillOrTitle.title };
    }
  }
  const first = activePrograms[0];
  return { id: first.id, slug: first.slug, title: first.title };
}

export async function GET(request) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });
  if (auth.user.role !== "USER") return fail("Skill gap peserta hanya tersedia untuk akun peserta.", 403);
  const careerPathId = new URL(request.url).searchParams.get("careerPathId");
  if (!/^[1-9]\d*$/.test(careerPathId || "")) return fail("Career Path tidak valid.", 400);

  try {
    // 1. Ambil Career Path aktif + seluruh kompetensi target dari path_skills
    const [pathRows] = await pool.execute(
      `SELECT cp.id career_path_id, cp.slug path_slug, cp.name path_name,
              s.id skill_id, s.name skill_name, ps.target_level, ps.weight
       FROM career_paths cp
       JOIN path_skills ps ON ps.career_path_id = cp.id
       JOIN skills s ON s.id = ps.skill_id
       WHERE cp.id = ? AND cp.is_active = 1
       ORDER BY CASE ps.skill_type WHEN 'CORE' THEN 0 WHEN 'SUPPORT' THEN 1 ELSE 2 END, s.id ASC`,
      [careerPathId]
    );
    if (!pathRows.length) {
      return fail("Career Path tidak ditemukan atau belum memiliki kompetensi.", 404);
    }

    // 2. Tentukan tepat 1 attempt COMPLETED terbaru untuk (user_id, career_path_id)
    const [latestAttempts] = await pool.execute(
      `SELECT id, DATE_FORMAT(completed_at, '%Y-%m-%dT%H:%i:%sZ') completed_at
       FROM skill_assessment_attempts
       WHERE user_id = ? AND career_path_id = ? AND status = 'COMPLETED'
       ORDER BY completed_at DESC, id DESC
       LIMIT 1`,
      [auth.user.userId, careerPathId]
    );
    const latestAttempt = latestAttempts[0] || null;

    // 3. Jika ada attempt COMPLETED terbaru, ambil seluruh hasil kompetensi KHUSUS dari attempt tersebut
    const resultsBySkill = new Map();
    if (latestAttempt) {
      const [resultRows] = await pool.execute(
        `SELECT skill_id, level, correct_count, total_count, weighted_score
         FROM skill_assessment_results
         WHERE attempt_id = ?`,
        [String(latestAttempt.id)]
      );
      for (const row of resultRows) {
        resultsBySkill.set(String(row.skill_id), row);
      }
    }

    // 4. Ambil module_progress COMPLETED jika ada (hanya sebagai penguat level saat sudah ada assessment)
    const [moduleRows] = await pool.execute(
      `SELECT m.primary_skill_id skill_id, MAX(ps_module.target_level) module_level
       FROM module_progress mp
       JOIN enrollments e ON e.id = mp.enrollment_id AND e.user_id = ?
       JOIN modules m ON m.id = mp.module_id AND m.class_id = mp.class_id
       JOIN classes c ON c.id = m.class_id AND c.id = e.class_id
       JOIN path_skills ps_module ON ps_module.career_path_id = m.career_path_id AND ps_module.skill_id = m.primary_skill_id
       WHERE mp.status = 'COMPLETED' AND c.career_path_id = ?
       GROUP BY m.primary_skill_id`,
      [auth.user.userId, careerPathId]
    );
    const moduleLevelBySkill = new Map();
    for (const row of moduleRows) {
      moduleLevelBySkill.set(String(row.skill_id), Number(row.module_level));
    }

    // 5. Cek apakah attempt terbaru memiliki hasil lengkap untuk semua kompetensi Career Path
    const isCompleteAttempt =
      Boolean(latestAttempt) &&
      pathRows.every((row) => resultsBySkill.has(String(row.skill_id)));
    const isIncompleteAssessment = Boolean(latestAttempt) && !isCompleteAttempt;
    const hasCompletedAssessment = isCompleteAttempt;

    // 6. Ambil program aktif milik Career Path dari DB untuk rekomendasi skill yang memiliki gap > 0
    const [programRows] = await pool.execute(
      `SELECT id, slug, title, skills
       FROM programs
       WHERE career_path_id = ? AND is_active = 1
       ORDER BY id ASC`,
      [careerPathId]
    );
    const activePrograms = programRows.map((prog) => {
      let parsedSkills = [];
      if (Array.isArray(prog.skills)) parsedSkills = prog.skills;
      else if (typeof prog.skills === "string") {
        try {
          const j = JSON.parse(prog.skills);
          if (Array.isArray(j)) parsedSkills = j;
        } catch {
          parsedSkills = [];
        }
      }
      return {
        id: String(prog.id),
        slug: prog.slug,
        title: prog.title,
        skills: parsedSkills,
      };
    });

    let totalCorrect = 0;
    let totalQuestions = 0;
    const targetLevels = [];

    const skills = pathRows.map((row) => {
      const sId = String(row.skill_id);
      const targetLevel = Number(row.target_level);
      const targetScore = getTargetScoreForLevel(targetLevel);
      const targetLevelLabel = getLevelLabel(targetLevel);
      targetLevels.push(targetLevel);

      const res = resultsBySkill.get(sId) || null;
      const modLevel = moduleLevelBySkill.has(sId) ? moduleLevelBySkill.get(sId) : null;

      if (!res) {
        return {
          skillId: sId,
          skillName: row.skill_name,
          targetLevel,
          targetScore,
          targetLevelLabel,
          assessmentLevel: null,
          assessmentScore: null,
          assessmentLevelLabel: null,
          moduleLevel: modLevel,
          effectiveLevel: null,
          effectiveLevelLabel: null,
          assessmentCompletedAt: latestAttempt?.completed_at ?? null,
          gap: null,
          gapPercentage: null,
          priority: null,
          status: "NOT_ASSESSED",
          recommendedProgram: null,
        };
      }

      const correctCount = Number(res.correct_count);
      const totalCount = Number(res.total_count);
      totalCorrect += correctCount;
      totalQuestions += totalCount;

      const assessmentLevel = Number(res.level);
      const assessmentScore =
        res.weighted_score !== null && res.weighted_score !== undefined
          ? Math.round(Number(res.weighted_score))
          : totalCount > 0
            ? Math.round((correctCount / totalCount) * 100)
            : 0;
      const assessmentLevelLabel = getLevelLabelForScore(assessmentScore);
      const effectiveLevel = Math.max(assessmentLevel, modLevel ?? 0);
      const { gap, priority } = getSkillGap(targetLevel, effectiveLevel, Number(row.weight));
      const gapPercentage = gap === 0 ? 0 : getGapPercentage(targetLevel, assessmentScore);
      const status = gap === 0 ? "AT_TARGET" : "GAP";

      const recommendedProgram =
        hasCompletedAssessment && status === "GAP"
          ? matchProgramForSkill(row.skill_name, activePrograms)
          : null;

      return {
        skillId: sId,
        skillName: row.skill_name,
        targetLevel,
        targetScore,
        targetLevelLabel,
        assessmentLevel,
        assessmentScore,
        assessmentLevelLabel,
        moduleLevel: modLevel,
        effectiveLevel,
        effectiveLevelLabel: getLevelLabel(effectiveLevel),
        assessmentCompletedAt: latestAttempt.completed_at,
        gap,
        gapPercentage,
        priority,
        status,
        recommendedProgram,
      };
    });

    const recommendedMap = new Map();
    if (hasCompletedAssessment) {
      const sortedByPriority = [...skills]
        .filter((s) => s.status === "GAP" && s.recommendedProgram)
        .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0) || (b.gap ?? 0) - (a.gap ?? 0));
      for (const s of sortedByPriority) {
        const key = s.recommendedProgram.slug;
        if (!recommendedMap.has(key)) {
          recommendedMap.set(key, {
            ...s.recommendedProgram,
            targetSkills: [s.skillName],
            highestPriority: s.priority,
          });
        } else {
          recommendedMap.get(key).targetSkills.push(s.skillName);
        }
      }
    }

    const overallScore =
      hasCompletedAssessment && totalQuestions > 0
        ? Math.round((totalCorrect / totalQuestions) * 100)
        : null;
    const currentLevelLabel =
      overallScore !== null ? getLevelLabelForScore(overallScore) : null;
    const minTarget = targetLevels.length ? Math.min(...targetLevels) : null;
    const maxTarget = targetLevels.length ? Math.max(...targetLevels) : null;
    const targetLevelLabel =
      minTarget === null
        ? null
        : minTarget === maxTarget
          ? getLevelLabel(minTarget)
          : `${getLevelLabel(minTarget)} – ${getLevelLabel(maxTarget)}`;

    const assessmentStatus = hasCompletedAssessment
      ? "COMPLETED"
      : isIncompleteAssessment
        ? "INCOMPLETE_DATA"
        : "NOT_ASSESSED";

    return NextResponse.json({
      success: true,
      data: {
        assessmentStatus,
        hasCompletedAssessment,
        isIncompleteAssessment,
        careerPath: {
          id: String(pathRows[0].career_path_id),
          slug: pathRows[0].path_slug,
          name: pathRows[0].path_name,
        },
        assessmentSummary: {
          overallScore,
          currentLevelLabel,
          targetLevelLabel,
          latestAttemptId: latestAttempt ? String(latestAttempt.id) : null,
          latestCompletedAt: latestAttempt ? latestAttempt.completed_at : null,
        },
        skills,
        recommendedPrograms: [...recommendedMap.values()],
      },
    });
  } catch (error) {
    console.error("Failed to calculate Skill Gap:", error);
    return fail("Gagal menghitung skill gap.", 500);
  }
}
