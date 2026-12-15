import "server-only";

import pool from "@/lib/db/connection";
import { logAdminAuditWithConn } from "@/lib/admin/audit-service";

/**
 * Checks whether a mentor has an active assignment for the given program.
 */
export async function isMentorAssignedToProgram(mentorUserId, programId, connOrPool = pool) {
  const uid = Number(mentorUserId);
  const pid = Number(programId);
  if (!Number.isInteger(uid) || uid <= 0 || !Number.isInteger(pid) || pid <= 0) {
    return false;
  }
  const [rows] = await connOrPool.execute(
    `SELECT 1 AS ok
     FROM mentor_program_assignments
     WHERE mentor_user_id = ? AND program_id = ? AND is_active = 1
     LIMIT 1`,
    [uid, pid]
  );
  return rows.length > 0;
}

export async function assertMentorProgramAssigned(mentorUserId, programId, connOrPool = pool) {
  const assigned = await isMentorAssignedToProgram(mentorUserId, programId, connOrPool);
  if (!assigned) {
    return {
      ok: false,
      status: 403,
      message: "Anda tidak memiliki penugasan aktif untuk program ini.",
    };
  }
  return { ok: true };
}

/**
 * Activates or reactivates a mentor-program assignment inside an existing DB transaction.
 * Preserves initial `assigned_at` and `created_at` while updating `last_activated_at` on reactivation.
 */
export async function activateMentorAssignmentWithConn(
  conn,
  { mentorUserId, programId, assignedBy = null }
) {
  await conn.execute(
    `INSERT INTO mentor_program_assignments
       (mentor_user_id, program_id, assigned_by, is_active, assigned_at, last_activated_at)
     VALUES (?, ?, ?, 1, UTC_TIMESTAMP(), UTC_TIMESTAMP())
     ON DUPLICATE KEY UPDATE
       last_activated_at = IF(is_active = 0, UTC_TIMESTAMP(), last_activated_at),
       is_active = 1,
       assigned_by = VALUES(assigned_by)`,
    [Number(mentorUserId), Number(programId), assignedBy ? Number(assignedBy) : null]
  );
}

export async function getAdminMentorAssignments(mentorUserId) {
  const uid = Number(mentorUserId);
  if (!Number.isInteger(uid) || uid <= 0) {
    return { ok: false, status: 400, message: "ID mentor tidak valid." };
  }

  const [mentorRows] = await pool.execute(
    `SELECT u.id, u.email, u.role, u.status,
            COALESCE(NULLIF(TRIM(pr.full_name), ''), u.email) AS full_name,
            mp.verification_status
     FROM users u
     LEFT JOIN profiles pr ON pr.user_id = u.id
     LEFT JOIN mentor_profiles mp ON mp.user_id = u.id
     WHERE u.id = ? AND u.role = 'MENTOR' AND u.deleted_at IS NULL
     LIMIT 1`,
    [uid]
  );
  const mentor = mentorRows[0];
  if (!mentor) {
    return { ok: false, status: 404, message: "Mentor tidak ditemukan." };
  }

  const [programRows] = await pool.execute(
    `SELECT p.id, p.title, p.category_label, p.is_active AS program_active,
            mpa.is_active AS assignment_active,
            mpa.assigned_at, mpa.last_activated_at
     FROM programs p
     LEFT JOIN mentor_program_assignments mpa
       ON mpa.program_id = p.id AND mpa.mentor_user_id = ?
     WHERE p.is_active = 1 OR mpa.id IS NOT NULL
     ORDER BY p.is_active DESC, p.title ASC`,
    [uid]
  );

  return {
    ok: true,
    status: 200,
    data: {
      mentor: {
        id: Number(mentor.id),
        email: mentor.email,
        fullName: mentor.full_name,
        status: mentor.status,
        verificationStatus: mentor.verification_status || "PENDING",
      },
      programs: programRows.map((p) => ({
        programId: Number(p.id),
        title: p.title,
        categoryLabel: p.category_label || "Program Belajar",
        programActive: Number(p.program_active) === 1,
        isAssigned: Number(p.assignment_active) === 1,
        hasHistoryRow: p.assignment_active !== null && p.assignment_active !== undefined,
        assignedAt: p.assigned_at ? new Date(p.assigned_at).toISOString() : null,
        lastActivatedAt: p.last_activated_at ? new Date(p.last_activated_at).toISOString() : null,
      })),
    },
  };
}

export async function updateAdminMentorAssignments({ actorId, mentorUserId, programIds }) {
  const uid = Number(mentorUserId);
  const actorNum = Number(actorId);
  if (!Number.isInteger(uid) || uid <= 0) {
    return { ok: false, status: 400, message: "ID mentor tidak valid." };
  }
  if (!Array.isArray(programIds)) {
    return { ok: false, status: 400, message: "Daftar program wajib berupa array." };
  }

  const cleanIds = [
    ...new Set(
      programIds
        .map((x) => Number(x))
        .filter((x) => Number.isInteger(x) && x > 0)
    ),
  ];

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [mentorRows] = await conn.execute(
      `SELECT u.id, u.role, u.status, mp.verification_status
       FROM users u
       LEFT JOIN mentor_profiles mp ON mp.user_id = u.id
       WHERE u.id = ? AND u.role = 'MENTOR' AND u.deleted_at IS NULL
       LIMIT 1 FOR UPDATE`,
      [uid]
    );
    const mentor = mentorRows[0];
    if (!mentor) {
      await conn.rollback();
      return { ok: false, status: 404, message: "Mentor tidak ditemukan." };
    }

    const isVerifiedAndActive =
      mentor.status === "ACTIVE" && mentor.verification_status === "VERIFIED";

    if (cleanIds.length > 0 && !isVerifiedAndActive) {
      await conn.rollback();
      return {
        ok: false,
        status: 409,
        message: "Mentor harus berstatus ACTIVE dan VERIFIED sebelum dapat ditugaskan ke program.",
      };
    }

    if (cleanIds.length > 0) {
      const ph = cleanIds.map(() => "?").join(",");
      const [validProgs] = await conn.execute(
        `SELECT id FROM programs WHERE id IN (${ph}) AND is_active = 1`,
        cleanIds
      );
      if (validProgs.length !== cleanIds.length) {
        await conn.rollback();
        return {
          ok: false,
          status: 400,
          message: "Terdapat program yang tidak ditemukan atau tidak aktif.",
        };
      }
    }

    const [beforeRows] = await conn.execute(
      `SELECT program_id FROM mentor_program_assignments
       WHERE mentor_user_id = ? AND is_active = 1
       ORDER BY program_id ASC`,
      [uid]
    );
    const beforeProgramIds = beforeRows.map((r) => Number(r.program_id));

    for (const pid of cleanIds) {
      await activateMentorAssignmentWithConn(conn, {
        mentorUserId: uid,
        programId: pid,
        assignedBy: actorNum,
      });
    }

    if (cleanIds.length > 0) {
      const ph = cleanIds.map(() => "?").join(",");
      await conn.execute(
        `UPDATE mentor_program_assignments
         SET is_active = 0, assigned_by = ?
         WHERE mentor_user_id = ? AND is_active = 1 AND program_id NOT IN (${ph})`,
        [actorNum, uid, ...cleanIds]
      );
    } else {
      await conn.execute(
        `UPDATE mentor_program_assignments
         SET is_active = 0, assigned_by = ?
         WHERE mentor_user_id = ? AND is_active = 1`,
        [actorNum, uid]
      );
    }

    await logAdminAuditWithConn(conn, {
      actorId: actorNum,
      actorRole: "ADMIN",
      action: "ADMIN_MENTOR_PROGRAM_ASSIGN",
      module: "MENTORS",
      targetType: "USER",
      targetId: uid,
      before: { assignedProgramIds: beforeProgramIds },
      after: { assignedProgramIds: cleanIds },
    });

    await conn.commit();
    return {
      ok: true,
      status: 200,
      data: { mentorUserId: uid, assignedProgramIds: cleanIds },
    };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}
