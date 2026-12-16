import "server-only";
import pool from "@/lib/db/connection";
import { ensureDiscussionSchema } from "@/lib/programs/discussion-schema";
import { assertActiveProgramAccess } from "@/lib/subscriptions/subscription-access-service";
import {
  createNotificationIdempotent,
  notifyUsersByRole,
} from "@/lib/notifications/notification-service";
import { logAdminAuditWithConn } from "@/lib/admin/audit-service";
import { assertMentorProgramAssigned } from "@/lib/mentor/assignment-service";

function toIso(val) {
  if (!val) return null;
  if (val instanceof Date) return val.toISOString();
  return String(val);
}

function mapDiscussionItem(row) {
  return {
    id: Number(row.id),
    programId: Number(row.program_id),
    programName: row.program_name || null,
    programSlug: row.program_slug || null,
    lessonId: row.lesson_id ? Number(row.lesson_id) : null,
    lessonTitle: row.lesson_title || null,
    userId: Number(row.user_id),
    parentId: row.parent_id ? Number(row.parent_id) : null,
    title: row.title || null,
    body: row.body,
    authorRole: row.author_role,
    authorName: row.author_name || (row.author_role === "MENTOR" ? "Mentor BakatKita" : "Peserta"),
    status: row.status,
    isHidden: Boolean(row.is_hidden),
    moderationReason: row.moderation_reason || null,
    moderatedAt: toIso(row.moderated_at),
    resolvedAt: toIso(row.resolved_at),
    createdAt: toIso(row.created_at),
  };
}

export async function listProgramDiscussions({ programId, lessonId = null, userId, role }) {
  await ensureDiscussionSchema();
  const progId = Number(programId);
  if (!Number.isInteger(progId) || progId <= 0) {
    return { ok: false, status: 400, message: "Program tidak valid." };
  }

  if (role === "USER") {
    const access = await assertActiveProgramAccess(userId, progId);
    if (!access.allowed) {
      return { ok: false, status: 403, message: "Akses program aktif diperlukan untuk membuka forum diskusi." };
    }
  }

  const filterByLesson = Number.isInteger(Number(lessonId)) && Number(lessonId) > 0;
  const [threadRows] = await pool.execute(
    `SELECT d.*, p.title AS program_name, p.slug AS program_slug,
            pl.title AS lesson_title,
            COALESCE(NULLIF(TRIM(pr.full_name), ''), CASE WHEN d.author_role = 'MENTOR' THEN 'Mentor BakatKita' ELSE 'Peserta BakatKita' END) AS author_name
     FROM program_discussions d
     JOIN programs p ON p.id = d.program_id
     LEFT JOIN program_lessons pl ON pl.id = d.lesson_id
     LEFT JOIN profiles pr ON pr.user_id = d.user_id
     WHERE d.program_id = ?
       AND d.parent_id IS NULL
       AND d.is_hidden = 0
       ${filterByLesson ? "AND (d.lesson_id = ? OR d.lesson_id IS NULL)" : ""}
     ORDER BY CASE WHEN d.status = 'OPEN' THEN 0 WHEN d.status = 'ANSWERED' THEN 1 ELSE 2 END ASC,
              d.created_at DESC, d.id DESC
     LIMIT 60`,
    filterByLesson ? [progId, Number(lessonId)] : [progId]
  );

  if (!threadRows.length) {
    return { ok: true, status: 200, items: [] };
  }

  const threadIds = threadRows.map((r) => Number(r.id));
  const placeholders = threadIds.map(() => "?").join(",");
  const [replyRows] = await pool.execute(
    `SELECT d.*, p.title AS program_name, p.slug AS program_slug,
            pl.title AS lesson_title,
            COALESCE(NULLIF(TRIM(pr.full_name), ''), CASE WHEN d.author_role = 'MENTOR' THEN 'Mentor BakatKita' ELSE 'Peserta BakatKita' END) AS author_name
     FROM program_discussions d
     JOIN programs p ON p.id = d.program_id
     LEFT JOIN program_lessons pl ON pl.id = d.lesson_id
     LEFT JOIN profiles pr ON pr.user_id = d.user_id
     WHERE d.parent_id IN (${placeholders})
       AND d.is_hidden = 0
     ORDER BY d.created_at ASC, d.id ASC`,
    threadIds
  );

  const repliesByParent = new Map();
  for (const row of replyRows) {
    const pid = Number(row.parent_id);
    if (!repliesByParent.has(pid)) repliesByParent.set(pid, []);
    repliesByParent.get(pid).push(mapDiscussionItem(row));
  }

  return {
    ok: true,
    status: 200,
    items: threadRows.map((row) => ({
      ...mapDiscussionItem(row),
      replies: repliesByParent.get(Number(row.id)) || [],
    })),
  };
}

export async function createProgramDiscussion({ programId, lessonId = null, userId, role, title, body }) {
  await ensureDiscussionSchema();
  const progId = Number(programId);
  if (!Number.isInteger(progId) || progId <= 0) {
    return { ok: false, status: 400, message: "Program tidak valid." };
  }

  if (role === "USER") {
    const access = await assertActiveProgramAccess(userId, progId);
    if (!access.allowed) {
      return { ok: false, status: 403, message: "Anda belum memiliki akses aktif pada program ini." };
    }
  }

  const cleanTitle = typeof title === "string" ? title.trim() : "";
  const cleanBody = typeof body === "string" ? body.trim() : "";
  if (cleanTitle.length < 4 || cleanTitle.length > 180) {
    return { ok: false, status: 400, message: "Judul pertanyaan wajib diisi (4–180 karakter)." };
  }
  if (cleanBody.length < 10 || cleanBody.length > 3000) {
    return { ok: false, status: 400, message: "Detail pertanyaan wajib diisi (10–3000 karakter)." };
  }

  let validLessonId = null;
  if (lessonId !== null && lessonId !== undefined && Number(lessonId) > 0) {
    const [lessonRows] = await pool.execute(
      `SELECT pl.id
       FROM program_lessons pl
       JOIN program_stages ps ON ps.id = pl.stage_id
       WHERE pl.id = ? AND ps.program_id = ?
       LIMIT 1`,
      [Number(lessonId), progId]
    );
    if (lessonRows.length) validLessonId = Number(lessonRows[0].id);
  }

  const safeRole = role === "MENTOR" ? "MENTOR" : role === "ADMIN" ? "ADMIN" : "USER";
  const [res] = await pool.execute(
    `INSERT INTO program_discussions (program_id, lesson_id, user_id, parent_id, title, body, author_role, status)
     VALUES (?, ?, ?, NULL, ?, ?, ?, 'OPEN')`,
    [progId, validLessonId, Number(userId), cleanTitle, cleanBody, safeRole]
  );

  const discussionId = Number(res.insertId);
  if (safeRole === "USER") {
    await notifyUsersByRole({
      role: "MENTOR",
      verifiedMentorsOnly: true,
      programId: progId,
      type: "DISCUSSION_NEW_QUESTION",
      title: `Pertanyaan Diskusi Baru: ${cleanTitle}`,
      body: cleanBody.slice(0, 220),
      linkUrl: "/mentor/discussions",
      eventKeyPrefix: `disc_new:${discussionId}`,
      referenceType: "PROGRAM_DISCUSSION",
      referenceId: discussionId,
      excludeUserId: Number(userId),
    });
  }

  return { ok: true, status: 201, discussionId };
}

export async function replyToProgramDiscussion({ discussionId, programId = null, userId, role, body }) {
  await ensureDiscussionSchema();
  const discId = Number(discussionId);
  if (!Number.isInteger(discId) || discId <= 0) {
    return { ok: false, status: 400, message: "Diskusi tidak valid." };
  }

  const [parentRows] = await pool.execute(
    `SELECT d.id, d.program_id, d.lesson_id, d.user_id, d.title, d.status, d.is_hidden,
            p.slug AS program_slug, p.title AS program_title
     FROM program_discussions d
     JOIN programs p ON p.id = d.program_id
     WHERE d.id = ? AND d.parent_id IS NULL
     LIMIT 1`,
    [discId]
  );
  const parent = parentRows[0];
  if (!parent || parent.is_hidden) {
    return { ok: false, status: 404, message: "Topik diskusi tidak ditemukan." };
  }
  if (programId !== null && Number(programId) !== Number(parent.program_id)) {
    return { ok: false, status: 400, message: "Topik diskusi tidak sesuai dengan program." };
  }

  if (role === "USER") {
    const access = await assertActiveProgramAccess(userId, Number(parent.program_id));
    if (!access.allowed) {
      return { ok: false, status: 403, message: "Anda belum memiliki akses aktif pada program ini." };
    }
  } else if (role === "MENTOR") {
    const assignCheck = await assertMentorProgramAssigned(userId, Number(parent.program_id));
    if (!assignCheck.ok) {
      return assignCheck;
    }
  }

  const cleanBody = typeof body === "string" ? body.trim() : "";
  if (cleanBody.length < 3 || cleanBody.length > 3000) {
    return { ok: false, status: 400, message: "Balasan wajib diisi (3–3000 karakter)." };
  }

  const safeRole = role === "MENTOR" ? "MENTOR" : role === "ADMIN" ? "ADMIN" : "USER";
  const [res] = await pool.execute(
    `INSERT INTO program_discussions (program_id, lesson_id, user_id, parent_id, title, body, author_role, status)
     VALUES (?, ?, ?, ?, NULL, ?, ?, 'OPEN')`,
    [Number(parent.program_id), parent.lesson_id, Number(userId), discId, cleanBody, safeRole]
  );

  const replyId = Number(res.insertId);
  if (safeRole === "MENTOR" && parent.status === "OPEN") {
    await pool.execute(
      `UPDATE program_discussions SET status = 'ANSWERED' WHERE id = ?`,
      [discId]
    );
  }

  if (safeRole === "MENTOR" && Number(parent.user_id) !== Number(userId)) {
    await createNotificationIdempotent({
      userId: Number(parent.user_id),
      type: "DISCUSSION_MENTOR_REPLY",
      title: `Mentor Menjawab: ${parent.title || parent.program_title}`,
      body: cleanBody.slice(0, 220),
      linkUrl: `/learning?programSlug=${encodeURIComponent(parent.program_slug)}`,
      eventKey: `disc_mentor_reply:${replyId}`,
      referenceType: "PROGRAM_DISCUSSION",
      referenceId: discId,
    });
  } else if (safeRole === "USER") {
    const [mentorRepliers] = await pool.execute(
      `SELECT DISTINCT user_id FROM program_discussions
       WHERE parent_id = ? AND author_role = 'MENTOR' AND user_id <> ?`,
      [discId, Number(userId)]
    );
    for (const m of mentorRepliers) {
      await createNotificationIdempotent({
        userId: Number(m.user_id),
        type: "DISCUSSION_THREAD_REPLY",
        title: `Balasan Baru di Diskusi: ${parent.title || parent.program_title}`,
        body: cleanBody.slice(0, 220),
        linkUrl: "/mentor/discussions",
        eventKey: `disc_reply_mentor:${replyId}:u${m.user_id}`,
        referenceType: "PROGRAM_DISCUSSION",
        referenceId: discId,
      });
    }
  }

  return { ok: true, status: 201, replyId };
}

export async function listMentorDiscussions({ mentorUserId, status = "ALL", programId = null } = {}) {
  await ensureDiscussionSchema();
  const uid = Number(mentorUserId);
  const validStatus = ["OPEN", "ANSWERED", "RESOLVED"].includes(status) ? status : null;
  const progId = Number(programId);
  const hasProg = Number.isInteger(progId) && progId > 0;

  const clauses = [
    "d.parent_id IS NULL",
    "d.is_hidden = 0",
    "EXISTS (SELECT 1 FROM mentor_program_assignments mpa WHERE mpa.mentor_user_id = ? AND mpa.program_id = d.program_id AND mpa.is_active = 1)",
  ];
  const params = [uid];
  if (validStatus) {
    clauses.push("d.status = ?");
    params.push(validStatus);
  }
  if (hasProg) {
    clauses.push("d.program_id = ?");
    params.push(progId);
  }

  const [threadRows] = await pool.execute(
    `SELECT d.*, p.title AS program_name, p.slug AS program_slug,
            pl.title AS lesson_title,
            COALESCE(NULLIF(TRIM(pr.full_name), ''), CASE WHEN d.author_role = 'MENTOR' THEN 'Mentor BakatKita' ELSE 'Peserta BakatKita' END) AS author_name
     FROM program_discussions d
     JOIN programs p ON p.id = d.program_id
     LEFT JOIN program_lessons pl ON pl.id = d.lesson_id
     LEFT JOIN profiles pr ON pr.user_id = d.user_id
     WHERE ${clauses.join(" AND ")}
     ORDER BY CASE WHEN d.status = 'OPEN' THEN 0 WHEN d.status = 'ANSWERED' THEN 1 ELSE 2 END ASC,
              d.created_at DESC, d.id DESC
     LIMIT 100`,
    params
  );

  const [programRows] = await pool.execute(
    `SELECT p.id, p.title, p.slug
     FROM programs p
     JOIN mentor_program_assignments mpa
       ON mpa.program_id = p.id AND mpa.mentor_user_id = ? AND mpa.is_active = 1
     WHERE p.is_active = 1
     ORDER BY p.title ASC`,
    [uid]
  );

  const [summaryRows] = await pool.execute(
    `SELECT
       COUNT(*) AS total,
       SUM(CASE WHEN d.status = 'OPEN' THEN 1 ELSE 0 END) AS open_count,
       SUM(CASE WHEN d.status = 'ANSWERED' THEN 1 ELSE 0 END) AS answered_count,
       SUM(CASE WHEN d.status = 'RESOLVED' THEN 1 ELSE 0 END) AS resolved_count
     FROM program_discussions d
     WHERE d.parent_id IS NULL
       AND d.is_hidden = 0
       AND EXISTS (SELECT 1 FROM mentor_program_assignments mpa WHERE mpa.mentor_user_id = ? AND mpa.program_id = d.program_id AND mpa.is_active = 1)`,
    [uid]
  );

  let repliesByParent = new Map();
  if (threadRows.length) {
    const ids = threadRows.map((r) => Number(r.id));
    const placeholders = ids.map(() => "?").join(",");
    const [replyRows] = await pool.execute(
      `SELECT d.*, p.title AS program_name, p.slug AS program_slug,
              pl.title AS lesson_title,
              COALESCE(NULLIF(TRIM(pr.full_name), ''), CASE WHEN d.author_role = 'MENTOR' THEN 'Mentor BakatKita' ELSE 'Peserta BakatKita' END) AS author_name
       FROM program_discussions d
       JOIN programs p ON p.id = d.program_id
       LEFT JOIN program_lessons pl ON pl.id = d.lesson_id
       LEFT JOIN profiles pr ON pr.user_id = d.user_id
       WHERE d.parent_id IN (${placeholders})
         AND d.is_hidden = 0
       ORDER BY d.created_at ASC, d.id ASC`,
      ids
    );
    for (const row of replyRows) {
      const pid = Number(row.parent_id);
      if (!repliesByParent.has(pid)) repliesByParent.set(pid, []);
      repliesByParent.get(pid).push(mapDiscussionItem(row));
    }
  }

  const s = summaryRows[0] || {};
  return {
    summary: {
      total: Number(s.total ?? 0),
      open: Number(s.open_count ?? 0),
      answered: Number(s.answered_count ?? 0),
      resolved: Number(s.resolved_count ?? 0),
    },
    programs: programRows.map((p) => ({ id: Number(p.id), title: p.title, slug: p.slug })),
    items: threadRows.map((row) => ({
      ...mapDiscussionItem(row),
      replies: repliesByParent.get(Number(row.id)) || [],
    })),
  };
}

export async function updateDiscussionStatusByMentor({ discussionId, status, mentorUserId }) {
  await ensureDiscussionSchema();
  const discId = Number(discussionId);
  if (!Number.isInteger(discId) || discId <= 0) {
    return { ok: false, status: 400, message: "Diskusi tidak valid." };
  }
  if (!["OPEN", "ANSWERED", "RESOLVED"].includes(status)) {
    return { ok: false, status: 400, message: "Status diskusi tidak valid." };
  }

  const uid = Number(mentorUserId);
  if (!Number.isInteger(uid) || uid <= 0) {
    return { ok: false, status: 401, message: "Identitas mentor tidak valid." };
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [discRows] = await conn.execute(
      `SELECT id, program_id
       FROM program_discussions
       WHERE id = ? AND parent_id IS NULL AND is_hidden = 0
       LIMIT 1 FOR UPDATE`,
      [discId]
    );
    if (!discRows.length) {
      await conn.rollback();
      return { ok: false, status: 404, message: "Topik diskusi tidak ditemukan." };
    }
    const assignCheck = await assertMentorProgramAssigned(uid, discRows[0].program_id, conn);
    if (!assignCheck.ok) {
      await conn.rollback();
      return assignCheck;
    }

    await conn.execute(
      `UPDATE program_discussions
       SET status = ?,
           resolved_by = CASE WHEN ? = 'RESOLVED' THEN ? ELSE NULL END,
           resolved_at = CASE WHEN ? = 'RESOLVED' THEN NOW() ELSE NULL END
       WHERE id = ? AND parent_id IS NULL AND is_hidden = 0`,
      [status, status, uid, status, discId]
    );

    await logAdminAuditWithConn(conn, {
      actorId: uid,
      actorRole: "MENTOR",
      action: "MENTOR_DISCUSSION_STATUS",
      module: "DISCUSSION_MODERATION",
      targetType: "PROGRAM_DISCUSSION",
      targetId: discId,
      after: { status },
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

export async function listAdminDiscussions({
  search = "",
  status = "ALL",
  programId = null,
  visibility = "ALL",
} = {}) {
  await ensureDiscussionSchema();

  const clauses = ["d.parent_id IS NULL"];
  const params = [];

  if (["OPEN", "ANSWERED", "RESOLVED"].includes(status)) {
    clauses.push("d.status = ?");
    params.push(status);
  }
  if (visibility === "VISIBLE") {
    clauses.push("d.is_hidden = 0");
  } else if (visibility === "HIDDEN") {
    clauses.push("d.is_hidden = 1");
  }

  const progId = Number(programId);
  if (Number.isInteger(progId) && progId > 0) {
    clauses.push("d.program_id = ?");
    params.push(progId);
  }

  const cleanSearch = typeof search === "string" ? search.trim() : "";
  if (cleanSearch) {
    const like = `%${cleanSearch}%`;
    clauses.push("(d.title LIKE ? OR d.body LIKE ? OR pr.full_name LIKE ?)");
    params.push(like, like, like);
  }

  const [threadRows] = await pool.execute(
    `SELECT d.*, p.title AS program_name, p.slug AS program_slug,
            pl.title AS lesson_title,
            COALESCE(NULLIF(TRIM(pr.full_name), ''), u.email, 'Peserta') AS author_name
     FROM program_discussions d
     JOIN programs p ON p.id = d.program_id
     LEFT JOIN program_lessons pl ON pl.id = d.lesson_id
     JOIN users u ON u.id = d.user_id
     LEFT JOIN profiles pr ON pr.user_id = d.user_id
     WHERE ${clauses.join(" AND ")}
     ORDER BY d.is_hidden DESC, d.created_at DESC, d.id DESC
     LIMIT 120`,
    params
  );

  const [programRows] = await pool.execute(
    `SELECT id, title, slug FROM programs ORDER BY title ASC`
  );

  const [summaryRows] = await pool.execute(
    `SELECT
       COUNT(*) AS total,
       SUM(CASE WHEN status = 'OPEN' AND is_hidden = 0 THEN 1 ELSE 0 END) AS open_count,
       SUM(CASE WHEN status = 'ANSWERED' AND is_hidden = 0 THEN 1 ELSE 0 END) AS answered_count,
       SUM(CASE WHEN is_hidden = 1 THEN 1 ELSE 0 END) AS hidden_count
     FROM program_discussions
     WHERE parent_id IS NULL`
  );

  const repliesByParent = new Map();
  if (threadRows.length) {
    const ids = threadRows.map((r) => Number(r.id));
    const placeholders = ids.map(() => "?").join(",");
    const [replyRows] = await pool.execute(
      `SELECT d.*, p.title AS program_name, p.slug AS program_slug,
              pl.title AS lesson_title,
              COALESCE(NULLIF(TRIM(pr.full_name), ''), u.email, 'Peserta') AS author_name
       FROM program_discussions d
       JOIN programs p ON p.id = d.program_id
       LEFT JOIN program_lessons pl ON pl.id = d.lesson_id
       JOIN users u ON u.id = d.user_id
       LEFT JOIN profiles pr ON pr.user_id = d.user_id
       WHERE d.parent_id IN (${placeholders})
       ORDER BY d.created_at ASC, d.id ASC`,
      ids
    );
    for (const row of replyRows) {
      const pid = Number(row.parent_id);
      if (!repliesByParent.has(pid)) repliesByParent.set(pid, []);
      repliesByParent.get(pid).push(mapDiscussionItem(row));
    }
  }

  const s = summaryRows[0] || {};
  return {
    summary: {
      total: Number(s.total ?? 0),
      open: Number(s.open_count ?? 0),
      answered: Number(s.answered_count ?? 0),
      hidden: Number(s.hidden_count ?? 0),
    },
    programs: programRows.map((p) => ({ id: Number(p.id), title: p.title, slug: p.slug })),
    items: threadRows.map((row) => ({
      ...mapDiscussionItem(row),
      replies: repliesByParent.get(Number(row.id)) || [],
    })),
  };
}

export async function moderateDiscussionByAdmin({
  discussionId,
  action,
  reason = "",
  adminUserId,
}) {
  await ensureDiscussionSchema();
  const discId = Number(discussionId);
  const actorNum = Number(adminUserId);
  if (!Number.isInteger(actorNum) || actorNum <= 0) {
    return { ok: false, status: 401, message: "Identitas admin tidak valid." };
  }
  if (!Number.isInteger(discId) || discId <= 0) {
    return { ok: false, status: 400, message: "ID diskusi tidak valid." };
  }
  if (!["HIDE", "UNHIDE", "DELETE"].includes(action)) {
    return { ok: false, status: 400, message: "Aksi moderasi tidak valid." };
  }

  const cleanReason = typeof reason === "string" ? reason.trim().slice(0, 255) : "";
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.execute(
      `SELECT id, program_id, parent_id, user_id, title, body, author_role, status, is_hidden, moderation_reason
       FROM program_discussions
       WHERE id = ? LIMIT 1 FOR UPDATE`,
      [discId]
    );
    const target = rows[0];
    if (!target) {
      await conn.rollback();
      return { ok: false, status: 404, message: "Konten diskusi tidak ditemukan." };
    }

    let before;
    let after;
    const auditAction =
      action === "HIDE" ? "HIDE_DISCUSSION" : action === "UNHIDE" ? "UNHIDE_DISCUSSION" : "DELETE_DISCUSSION";

    if (action === "DELETE") {
      await conn.execute(`DELETE FROM program_discussions WHERE id = ?`, [discId]);
      before = {
        id: Number(target.id),
        programId: Number(target.program_id),
        parentId: target.parent_id ? Number(target.parent_id) : null,
        authorRole: target.author_role,
        title: target.title,
        isHidden: Boolean(target.is_hidden),
      };
      after = { deleted: true, reason: cleanReason || null };
    } else {
      const nextHidden = action === "HIDE" ? 1 : 0;
      await conn.execute(
        `UPDATE program_discussions
         SET is_hidden = ?,
             moderated_by = ?,
             moderated_at = NOW(),
             moderation_reason = ?
         WHERE id = ?`,
        [nextHidden, actorNum, nextHidden ? cleanReason || "Disembunyikan oleh Admin" : null, discId]
      );
      before = {
        id: Number(target.id),
        programId: Number(target.program_id),
        parentId: target.parent_id ? Number(target.parent_id) : null,
        isHidden: Boolean(target.is_hidden),
      };
      after = {
        isHidden: Boolean(nextHidden),
        reason: nextHidden ? cleanReason || "Disembunyikan oleh Admin" : null,
      };
    }

    await logAdminAuditWithConn(conn, {
      actorId: actorNum,
      actorRole: "ADMIN",
      action: auditAction,
      module: "DISCUSSION_MODERATION",
      targetType: "PROGRAM_DISCUSSION",
      targetId: discId,
      before,
      after,
      status: "SUCCESS",
    });

    await conn.commit();
    return { ok: true, status: 200, before, after };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

export async function deleteDiscussionByAdmin(discussionId, adminUserId) {
  return moderateDiscussionByAdmin({ discussionId, action: "DELETE", adminUserId });
}
