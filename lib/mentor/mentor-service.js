import "server-only";

import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import { ensureProjectTables } from "@/lib/projects/project-schema";
import { logAdminAuditWithConn } from "@/lib/admin/audit-service";
import { assertMentorProgramAssigned } from "@/lib/mentor/assignment-service";
import { createNotificationIdempotent } from "@/lib/notifications/notification-service";

function toIso(value) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : String(value);
}

function parseJson(raw, fallback = []) {
  if (!raw) return fallback;
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function assertVerifiedMentor(mentorId) {
  const rows = await query(
    `SELECT verification_status FROM mentor_profiles WHERE user_id = ? LIMIT 1`,
    [Number(mentorId)]
  );
  const status = rows[0]?.verification_status || "PENDING";
  if (status !== "VERIFIED") {
    return {
      ok: false,
      status: 403,
      message:
        status === "REJECTED"
          ? "Akun Mentor Anda berstatus REJECTED. Hubungi Administrator."
          : "Akun Mentor Anda masih menunggu verifikasi Administrator.",
    };
  }
  return { ok: true };
}

export async function getMentorProfileData(mentorId) {
  const uid = Number(mentorId);
  const rows = await query(
    `SELECT u.id, u.email, u.status,
            pr.full_name, pr.headline, pr.avatar_file_id,
            mp.verification_status, mp.expertise, mp.bio, mp.portfolio_url, mp.verification_notes, mp.verified_at
     FROM users u
     LEFT JOIN profiles pr ON pr.user_id = u.id
     LEFT JOIN mentor_profiles mp ON mp.user_id = u.id
     WHERE u.id = ? LIMIT 1`,
    [uid]
  );
  const r = rows[0];
  if (!r) return null;
  return {
    id: Number(r.id),
    name: r.full_name?.trim() || "Mentor",
    email: r.email || "",
    headline: r.headline || "",
    avatarUrl: r.avatar_file_id
      ? `/api/profile/avatar/${encodeURIComponent(String(r.avatar_file_id))}`
      : null,
    verificationStatus: r.verification_status || "PENDING",
    expertise: r.expertise || "",
    bio: r.bio || "",
    portfolioUrl: r.portfolio_url || "",
    verificationNotes: r.verification_notes || "",
    verifiedAt: toIso(r.verified_at),
  };
}

export async function updateMentorProfileData({ mentorId, expertise, bio, portfolioUrl }) {
  const uid = Number(mentorId);
  const cleanExpertise = typeof expertise === "string" ? expertise.trim().slice(0, 255) : "";
  const cleanBio = typeof bio === "string" ? bio.trim().slice(0, 1000) : "";
  let cleanPortfolio = "";
  if (typeof portfolioUrl === "string" && portfolioUrl.trim()) {
    try {
      const parsed = new URL(portfolioUrl.trim());
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return { ok: false, status: 400, message: "URL portofolio harus diawali http:// atau https://." };
      }
      cleanPortfolio = parsed.toString().slice(0, 255);
    } catch {
      return { ok: false, status: 400, message: "Format URL portofolio tidak valid." };
    }
  }

  await pool.execute(
    `INSERT INTO mentor_profiles (user_id, expertise, bio, portfolio_url, created_at, updated_at)
     VALUES (?, ?, ?, ?, NOW(), NOW())
     ON DUPLICATE KEY UPDATE
       expertise = VALUES(expertise),
       bio = VALUES(bio),
       portfolio_url = VALUES(portfolio_url),
       updated_at = NOW()`,
    [uid, cleanExpertise || null, cleanBio || null, cleanPortfolio || null]
  );

  return { ok: true, status: 200, data: await getMentorProfileData(uid) };
}

export async function getMentorOverview(mentorId) {
  const uid = Number(mentorId);
  await ensureProjectTables();

  const [profile, kpiRows, recentQueue] = await Promise.all([
    getMentorProfileData(uid),
    query(
      `SELECT
         SUM(CASE WHEN s.status = 'SUBMITTED' AND s.assigned_mentor_id IS NULL AND mpa.id IS NOT NULL THEN 1 ELSE 0 END) AS open_queue,
         SUM(CASE WHEN s.status = 'IN_REVIEW' AND s.assigned_mentor_id = ? AND mpa.id IS NOT NULL THEN 1 ELSE 0 END) AS my_in_review,
         SUM(CASE WHEN s.reviewed_by = ? THEN 1 ELSE 0 END) AS total_reviewed_by_me,
         SUM(CASE WHEN s.reviewed_by = ? AND s.status = 'APPROVED' THEN 1 ELSE 0 END) AS approved_by_me,
         ROUND(AVG(CASE WHEN s.reviewed_by = ? THEN s.total_score ELSE NULL END), 1) AS avg_score_by_me
       FROM program_project_submissions s
       LEFT JOIN mentor_program_assignments mpa
         ON mpa.program_id = s.program_id AND mpa.mentor_user_id = ? AND mpa.is_active = 1`,
      [uid, uid, uid, uid, uid]
    ),
    query(
      `SELECT s.id, s.attempt_no, s.status, s.submitted_at, s.total_score,
              COALESCE(pr.full_name, u.email) AS learner_name,
              p.title AS program_title,
              pp.title AS project_title
       FROM program_project_submissions s
       JOIN mentor_program_assignments mpa
         ON mpa.program_id = s.program_id AND mpa.mentor_user_id = ? AND mpa.is_active = 1
       JOIN users u ON u.id = s.user_id
       LEFT JOIN profiles pr ON pr.user_id = u.id
       JOIN programs p ON p.id = s.program_id
       JOIN program_projects pp ON pp.id = s.project_id
       WHERE s.status IN ('SUBMITTED', 'IN_REVIEW')
       ORDER BY FIELD(s.status, 'IN_REVIEW', 'SUBMITTED'), s.submitted_at ASC
       LIMIT 6`,
      [uid]
    ),
  ]);

  const k = kpiRows[0] || {};
  return {
    profile,
    kpis: {
      openQueue: Number(k.open_queue ?? 0),
      myInReview: Number(k.my_in_review ?? 0),
      totalReviewedByMe: Number(k.total_reviewed_by_me ?? 0),
      approvedByMe: Number(k.approved_by_me ?? 0),
      avgScoreByMe: k.avg_score_by_me === null ? null : Number(k.avg_score_by_me),
    },
    recentQueue: recentQueue.map((row) => ({
      id: Number(row.id),
      attemptNo: Number(row.attempt_no),
      status: row.status,
      learnerName: row.learner_name,
      programTitle: row.program_title,
      projectTitle: row.project_title,
      submittedAt: toIso(row.submitted_at),
    })),
  };
}

export async function listMentorReviewQueue({ mentorId, tab = "pool", search = "" } = {}) {
  const uid = Number(mentorId);
  await ensureProjectTables();

  const conditions = [];
  const params = [];

  if (tab === "pool") {
    conditions.push("s.status = 'SUBMITTED' AND s.assigned_mentor_id IS NULL");
    conditions.push(
      "EXISTS (SELECT 1 FROM mentor_program_assignments mpa WHERE mpa.mentor_user_id = ? AND mpa.program_id = s.program_id AND mpa.is_active = 1)"
    );
    params.push(uid);
  } else if (tab === "mine") {
    conditions.push("s.status = 'IN_REVIEW' AND s.assigned_mentor_id = ?");
    params.push(uid);
    conditions.push(
      "EXISTS (SELECT 1 FROM mentor_program_assignments mpa WHERE mpa.mentor_user_id = ? AND mpa.program_id = s.program_id AND mpa.is_active = 1)"
    );
    params.push(uid);
  } else if (tab === "revision") {
    conditions.push("s.status = 'REVISION_NEEDED'");
    conditions.push(
      "(s.reviewed_by = ? OR EXISTS (SELECT 1 FROM mentor_program_assignments mpa WHERE mpa.mentor_user_id = ? AND mpa.program_id = s.program_id AND mpa.is_active = 1))"
    );
    params.push(uid, uid);
  } else if (tab === "approved") {
    conditions.push("s.status = 'APPROVED'");
    conditions.push(
      "(s.reviewed_by = ? OR EXISTS (SELECT 1 FROM mentor_program_assignments mpa WHERE mpa.mentor_user_id = ? AND mpa.program_id = s.program_id AND mpa.is_active = 1))"
    );
    params.push(uid, uid);
  } else {
    conditions.push(
      "(s.reviewed_by = ? OR EXISTS (SELECT 1 FROM mentor_program_assignments mpa WHERE mpa.mentor_user_id = ? AND mpa.program_id = s.program_id AND mpa.is_active = 1))"
    );
    params.push(uid, uid);
  }

  if (search && search.trim()) {
    const like = `%${search.trim()}%`;
    conditions.push("(pr.full_name LIKE ? OR u.email LIKE ? OR p.title LIKE ? OR pp.title LIKE ?)");
    params.push(like, like, like, like);
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const [submissionRows, rubricRows] = await Promise.all([
    query(
      `SELECT s.*,
              u.email AS learner_email,
              COALESCE(pr.full_name, u.email) AS learner_name,
              p.title AS program_title, p.category_label,
              COALESCE(NULLIF(s.project_title_snapshot, ''), pp.title) AS project_title,
              pp.brief, pp.submission_rules, pp.passing_score,
              COALESCE(mpr.full_name, mu.email) AS assigned_mentor_name
       FROM program_project_submissions s
       JOIN users u ON u.id = s.user_id
       LEFT JOIN profiles pr ON pr.user_id = u.id
       JOIN programs p ON p.id = s.program_id
       JOIN program_projects pp ON pp.id = s.project_id
       LEFT JOIN users mu ON mu.id = COALESCE(s.reviewed_by, s.assigned_mentor_id)
       LEFT JOIN profiles mpr ON mpr.user_id = mu.id
       ${whereSql}
       ORDER BY FIELD(s.status, 'IN_REVIEW', 'SUBMITTED', 'REVISION_NEEDED', 'APPROVED'), s.submitted_at ASC
       LIMIT 100`,
      params
    ),
    query(
      `SELECT id, project_id, name, description, weight_percent, position, rubric_version
       FROM program_project_rubrics
       WHERE is_active = 1
       ORDER BY project_id ASC, position ASC, id ASC`,
      []
    ),
  ]);

  const rubricsByProject = new Map();
  for (const r of rubricRows) {
    const pid = Number(r.project_id);
    if (!rubricsByProject.has(pid)) rubricsByProject.set(pid, []);
    rubricsByProject.get(pid).push({
      id: Number(r.id),
      name: r.name,
      description: r.description || "",
      weightPercent: Number(r.weight_percent),
      position: Number(r.position),
    });
  }

  return submissionRows.map((s) => {
    const snap = parseJson(s.rubric_snapshot_json, null);
    const snapCriteria =
      snap && Array.isArray(snap.criteria) && snap.criteria.length > 0
        ? snap.criteria.map((c, idx) => ({
            id: Number(c.id),
            name: c.name,
            description: c.description || "",
            weightPercent: Number(c.weightPercent ?? c.weight_percent ?? 0),
            position: Number(c.position ?? idx + 1),
          }))
        : null;
    const effectivePassingScore =
      snap && snap.passingScore !== undefined && snap.passingScore !== null
        ? Number(snap.passingScore)
        : Number(s.passing_score ?? 75);
    const effectiveRubricVersion = s.rubric_version
      ? Number(s.rubric_version)
      : snap?.rubricVersion ?? snap?.version ?? null;
    return {
      id: Number(s.id),
      projectId: Number(s.project_id),
      programId: Number(s.program_id),
      learnerId: Number(s.user_id),
      learnerName: s.learner_name,
      learnerEmail: s.learner_email,
      programTitle: s.program_title,
      categoryLabel: s.category_label || "Program Belajar",
      projectTitle: s.project_title,
      brief: s.brief,
      submissionRules: s.submission_rules || "",
      passingScore: effectivePassingScore,
      rubricVersion: effectiveRubricVersion,
      rubricSnapshot: snap,
      attemptNo: Number(s.attempt_no),
      linkUrl: s.link_url || "",
      hasFile: Boolean(s.file_storage_key),
      fileName: s.file_original_name || "",
      note: s.note || "",
      status: s.status,
      assignedMentorId: s.assigned_mentor_id ? Number(s.assigned_mentor_id) : null,
      assignedMentorName: s.assigned_mentor_name || null,
      totalScore: s.total_score === null ? null : Number(s.total_score),
      feedback: s.feedback || "",
      criterionScores: parseJson(s.criterion_scores_json, []),
      reviewedAt: toIso(s.reviewed_at),
      submittedAt: toIso(s.submitted_at),
      rubrics: snapCriteria || rubricsByProject.get(Number(s.project_id)) || [],
    };
  });
}

export async function claimMentorReview({ mentorId, submissionId }) {
  const uid = Number(mentorId);
  const sid = Number(submissionId);
  if (!Number.isInteger(sid) || sid <= 0) {
    return { ok: false, status: 400, message: "ID submission tidak valid." };
  }

  await ensureProjectTables();
  const guard = await assertVerifiedMentor(uid);
  if (!guard.ok) return guard;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [targetRows] = await conn.execute(
      `SELECT id, program_id, status, assigned_mentor_id
       FROM program_project_submissions
       WHERE id = ? LIMIT 1 FOR UPDATE`,
      [sid]
    );
    if (!targetRows.length) {
      await conn.rollback();
      return { ok: false, status: 404, message: "Submission tidak ditemukan." };
    }
    const targetSub = targetRows[0];
    const assignCheck = await assertMentorProgramAssigned(uid, targetSub.program_id, conn);
    if (!assignCheck.ok) {
      await conn.rollback();
      return assignCheck;
    }

    const [res] = await conn.execute(
      `UPDATE program_project_submissions
       SET status = 'IN_REVIEW', assigned_mentor_id = ?, assigned_at = UTC_TIMESTAMP()
       WHERE id = ? AND status = 'SUBMITTED' AND assigned_mentor_id IS NULL`,
      [uid, sid]
    );

    if (res.affectedRows === 0) {
      await conn.rollback();
      if (Number(targetSub.assigned_mentor_id) === uid && targetSub.status === "IN_REVIEW") {
        return { ok: true, status: 200 };
      }
      return {
        ok: false,
        status: 409,
        message: "Submission ini sudah diambil oleh Mentor lain atau sudah selesai dinilai.",
      };
    }

    await logAdminAuditWithConn(conn, {
      actorId: uid,
      actorRole: "MENTOR",
      action: "MENTOR_REVIEW_CLAIM",
      module: "MENTOR_REVIEWS",
      targetType: "PROJECT_SUBMISSION",
      targetId: sid,
      after: { status: "IN_REVIEW", assignedMentorId: uid },
    });

    await conn.commit();
    return { ok: true, status: 200 };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

export async function submitMentorEvaluation({ mentorId, submissionId, scores, feedback, decision }) {
  const uid = Number(mentorId);
  const sid = Number(submissionId);
  if (!Number.isInteger(sid) || sid <= 0) {
    return { ok: false, status: 400, message: "ID submission tidak valid." };
  }

  await ensureProjectTables();
  const guard = await assertVerifiedMentor(uid);
  if (!guard.ok) return guard;

  const cleanFeedback = typeof feedback === "string" ? feedback.trim() : "";
  if (cleanFeedback.length < 10) {
    return {
      ok: false,
      status: 400,
      message: "Feedback evaluasi untuk peserta wajib diisi minimal 10 karakter.",
    };
  }

  const conn = await pool.getConnection();
  let sub;
  let totalScore = 0;
  let criterionScores = [];
  let finalStatus = "REVISION_NEEDED";

  try {
    await conn.beginTransaction();

    const [subRows] = await conn.execute(
      `SELECT s.*, pp.passing_score, pp.active_rubric_version, p.title AS program_title
       FROM program_project_submissions s
       JOIN program_projects pp ON pp.id = s.project_id
       JOIN programs p ON p.id = s.program_id
       WHERE s.id = ? LIMIT 1 FOR UPDATE`,
      [sid]
    );
    sub = subRows[0];
    if (!sub) {
      await conn.rollback();
      return { ok: false, status: 404, message: "Submission tidak ditemukan." };
    }

    const assignCheck = await assertMentorProgramAssigned(uid, sub.program_id, conn);
    if (!assignCheck.ok) {
      await conn.rollback();
      return assignCheck;
    }

    if (sub.status === "APPROVED") {
      await conn.rollback();
      return {
        ok: false,
        status: 409,
        message: "Submission yang sudah berstatus APPROVED tidak dapat dievaluasi ulang.",
      };
    }

    if (sub.status === "REVISION_NEEDED") {
      await conn.rollback();
      return {
        ok: false,
        status: 409,
        message: "Submission ini berstatus REVISION_NEEDED. Evaluasi baru hanya dapat dilakukan setelah peserta mengirimkan revisi baru.",
      };
    }

    if (!["SUBMITTED", "IN_REVIEW"].includes(sub.status)) {
      await conn.rollback();
      return {
        ok: false,
        status: 409,
        message: `Submission berstatus ${sub.status} tidak dapat dievaluasi.`,
      };
    }

    if (sub.status === "IN_REVIEW" && sub.assigned_mentor_id && Number(sub.assigned_mentor_id) !== uid) {
      await conn.rollback();
      return { ok: false, status: 403, message: "Submission ini sedang dikunci oleh Mentor lain." };
    }

    const existingSnapshot = parseJson(sub.rubric_snapshot_json, null);
    let rubricRows = [];
    let passingScore = Number(sub.passing_score ?? 75);
    let activeVersion = Number(sub.active_rubric_version ?? 1);

    if (
      existingSnapshot &&
      Array.isArray(existingSnapshot.criteria) &&
      existingSnapshot.criteria.length > 0
    ) {
      rubricRows = existingSnapshot.criteria.map((c, idx) => ({
        id: Number(c.id),
        name: c.name,
        description: c.description || "",
        weight_percent: Number(c.weightPercent ?? c.weight_percent ?? 0),
        position: Number(c.position ?? idx + 1),
        rubric_version: Number(
          sub.rubric_version ?? existingSnapshot.rubricVersion ?? existingSnapshot.version ?? activeVersion
        ),
      }));
      if (existingSnapshot.passingScore !== undefined && existingSnapshot.passingScore !== null) {
        passingScore = Number(existingSnapshot.passingScore);
      }
      activeVersion = Number(
        sub.rubric_version ?? existingSnapshot.rubricVersion ?? existingSnapshot.version ?? activeVersion
      );
    } else {
      const [liveRubricRows] = await conn.execute(
        `SELECT id, name, description, weight_percent, position, rubric_version
         FROM program_project_rubrics
         WHERE project_id = ? AND is_active = 1
         ORDER BY position ASC, id ASC`,
        [sub.project_id]
      );
      rubricRows = liveRubricRows;
      activeVersion = Number(sub.active_rubric_version ?? rubricRows[0]?.rubric_version ?? 1);
    }

    if (!rubricRows.length) {
      await conn.rollback();
      return { ok: false, status: 400, message: "Rubrik penilaian untuk project ini belum diatur." };
    }

    const scoreMap = new Map();
    if (Array.isArray(scores)) {
      for (const item of scores) {
        scoreMap.set(Number(item.criterionId), Number(item.score));
      }
    } else if (scores && typeof scores === "object") {
      for (const [k, v] of Object.entries(scores)) {
        scoreMap.set(Number(k), Number(v));
      }
    }

    let weightedSum = 0;
    let totalWeight = 0;
    criterionScores = [];

    for (const r of rubricRows) {
      const val = scoreMap.get(Number(r.id));
      if (!Number.isFinite(val) || val < 0 || val > 100) {
        await conn.rollback();
        return {
          ok: false,
          status: 400,
          message: `Nilai untuk kriteria "${r.name}" harus berupa angka 0–100.`,
        };
      }
      const roundedVal = Math.round(val);
      const weight = Number(r.weight_percent);
      weightedSum += roundedVal * weight;
      totalWeight += weight;
      criterionScores.push({
        criterionId: Number(r.id),
        name: r.name,
        weightPercent: weight,
        score: roundedVal,
      });
    }

    totalScore = totalWeight > 0 ? Number((weightedSum / totalWeight).toFixed(2)) : 0;

    finalStatus = totalScore >= passingScore ? "APPROVED" : "REVISION_NEEDED";
    if (decision === "REVISION_NEEDED") {
      finalStatus = "REVISION_NEEDED";
    } else if (decision === "APPROVED") {
      if (totalScore < passingScore) {
        await conn.rollback();
        return {
          ok: false,
          status: 400,
          message: `Total skor (${totalScore}) masih di bawah batas lulus (${passingScore}). Naikkan nilai atau pilih Perlu Revisi.`,
        };
      }
      finalStatus = "APPROVED";
    }

    const rubricSnapshot =
      existingSnapshot &&
      Array.isArray(existingSnapshot.criteria) &&
      existingSnapshot.criteria.length > 0
        ? existingSnapshot
        : {
            rubricVersion: activeVersion,
            version: activeVersion,
            passingScore,
            criteria: rubricRows.map((r, idx) => ({
              id: Number(r.id),
              name: r.name,
              description: r.description || "",
              weightPercent: Number(r.weight_percent),
              position: Number(r.position ?? idx + 1),
            })),
          };

    const [updRes] = await conn.execute(
      `UPDATE program_project_submissions
       SET status = ?,
           assigned_mentor_id = COALESCE(assigned_mentor_id, ?),
           total_score = ?,
           feedback = ?,
           criterion_scores_json = CAST(? AS JSON),
           rubric_version = ?,
           rubric_snapshot_json = CAST(? AS JSON),
           reviewed_by = ?,
           reviewed_at = UTC_TIMESTAMP()
       WHERE id = ? AND status IN ('SUBMITTED', 'IN_REVIEW')`,
      [
        finalStatus,
        uid,
        totalScore,
        cleanFeedback.slice(0, 4000),
        JSON.stringify(criterionScores),
        activeVersion,
        JSON.stringify(rubricSnapshot),
        uid,
        sid,
      ]
    );

    if (Number(updRes?.affectedRows || 0) !== 1) {
      await conn.rollback();
      return {
        ok: false,
        status: 409,
        message: "Submission ini sedang atau sudah dievaluasi oleh proses lain.",
      };
    }

    await logAdminAuditWithConn(conn, {
      actorId: uid,
      actorRole: "MENTOR",
      action: "MENTOR_PROJECT_EVALUATE",
      module: "MENTOR_REVIEWS",
      targetType: "PROJECT_SUBMISSION",
      targetId: sid,
      before: { status: sub.status },
      after: {
        status: finalStatus,
        totalScore,
        rubricVersion: activeVersion,
        attemptNo: Number(sub.attempt_no),
      },
    });

    await conn.commit();
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }

  // Send notification to learner
  const notifTitle =
    finalStatus === "APPROVED"
      ? `Project Lulus: ${sub.program_title}`
      : `Revisi Project: ${sub.program_title}`;
  const notifBody =
    finalStatus === "APPROVED"
      ? `Selamat! Project Attempt #${sub.attempt_no} Anda memperoleh skor ${totalScore} dan dinyatakan LULUS. Anda dapat mengklaim sertifikat setelah mengisi ulasan.`
      : `Mentor telah meninjau Project Attempt #${sub.attempt_no} Anda (skor ${totalScore}) dan meminta revisi. Cek feedback Mentor di menu Project.`;

  await createNotificationIdempotent({
    userId: sub.user_id,
    type: finalStatus === "APPROVED" ? "PROJECT_APPROVED" : "PROJECT_REVISION",
    title: notifTitle,
    body: notifBody,
    linkUrl: finalStatus === "APPROVED" ? "/achievements" : `/submissions`,
    eventKey: `project_eval:${sid}:${finalStatus}:${sub.attempt_no}`,
    referenceType: "PROJECT_SUBMISSION",
    referenceId: sid,
  });

  return {
    ok: true,
    status: 200,
    data: { status: finalStatus, totalScore, criterionScores },
  };
}

export async function listMentorRubricsWorkspace(mentorId) {
  const uid = Number(mentorId);
  if (!Number.isInteger(uid) || uid <= 0) {
    return [];
  }
  await ensureProjectTables();

  const [projects, rubrics] = await Promise.all([
    query(
      `SELECT pp.id, pp.program_id, pp.title, pp.brief, pp.submission_rules, pp.passing_score, pp.is_active,
              p.title AS program_title, p.category_label,
              (SELECT COUNT(*) FROM program_project_submissions s WHERE s.project_id = pp.id) AS submission_count
       FROM program_projects pp
       JOIN programs p ON p.id = pp.program_id
       JOIN mentor_program_assignments mpa
         ON mpa.program_id = p.id AND mpa.mentor_user_id = ? AND mpa.is_active = 1
       ORDER BY p.id ASC`,
      [uid]
    ),
    query(
      `SELECT id, project_id, name, description, weight_percent, position, rubric_version
       FROM program_project_rubrics
       WHERE is_active = 1
       ORDER BY project_id ASC, position ASC, id ASC`,
      []
    ),
  ]);

  const rubricsByProject = new Map();
  for (const r of rubrics) {
    const pid = Number(r.project_id);
    if (!rubricsByProject.has(pid)) rubricsByProject.set(pid, []);
    rubricsByProject.get(pid).push({
      id: Number(r.id),
      name: r.name,
      description: r.description || "",
      weightPercent: Number(r.weight_percent),
      position: Number(r.position),
    });
  }

  return projects.map((p) => ({
    id: Number(p.id),
    programId: Number(p.program_id),
    programTitle: p.program_title,
    categoryLabel: p.category_label || "Program Belajar",
    title: p.title,
    brief: p.brief,
    submissionRules: p.submission_rules || "",
    passingScore: Number(p.passing_score ?? 75),
    isActive: Number(p.is_active) === 1,
    submissionCount: Number(p.submission_count ?? 0),
    rubrics: rubricsByProject.get(Number(p.id)) || [],
  }));
}

export async function listMentorLearners({ mentorId, search = "" } = {}) {
  const uid = Number(mentorId);
  await ensureProjectTables();

  const conditions = [
    "EXISTS (SELECT 1 FROM mentor_program_assignments mpa WHERE mpa.mentor_user_id = ? AND mpa.program_id = s.program_id AND mpa.is_active = 1)",
  ];
  const params = [uid];
  if (search && search.trim()) {
    const like = `%${search.trim()}%`;
    conditions.push("(pr.full_name LIKE ? OR u.email LIKE ? OR p.title LIKE ?)");
    params.push(like, like, like);
  }
  const whereSql = `WHERE ${conditions.join(" AND ")}`;

  const rows = await query(
    `SELECT u.id AS user_id, COALESCE(pr.full_name, u.email) AS learner_name, u.email AS learner_email,
            p.id AS program_id, p.title AS program_title,
            COUNT(s.id) AS total_attempts,
            MAX(s.attempt_no) AS latest_attempt,
            SUBSTRING_INDEX(GROUP_CONCAT(s.status ORDER BY s.attempt_no DESC, s.id DESC), ',', 1) AS latest_status,
            MAX(s.total_score) AS best_score,
            MAX(s.submitted_at) AS last_submitted_at
     FROM program_project_submissions s
     JOIN users u ON u.id = s.user_id
     LEFT JOIN profiles pr ON pr.user_id = u.id
     JOIN programs p ON p.id = s.program_id
     ${whereSql}
     GROUP BY u.id, pr.full_name, u.email, p.id, p.title
     ORDER BY last_submitted_at DESC
     LIMIT 100`,
    params
  );

  return rows.map((r) => ({
    userId: Number(r.user_id),
    learnerName: r.learner_name,
    learnerEmail: r.learner_email,
    programId: Number(r.program_id),
    programTitle: r.program_title,
    totalAttempts: Number(r.total_attempts ?? 0),
    latestAttempt: Number(r.latest_attempt ?? 1),
    latestStatus: r.latest_status,
    bestScore: r.best_score === null ? null : Number(r.best_score),
    lastSubmittedAt: toIso(r.last_submitted_at),
  }));
}
