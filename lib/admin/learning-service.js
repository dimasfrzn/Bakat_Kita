import "server-only";

import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import { logAdminAuditWithConn } from "@/lib/admin/audit-service";

function parseJsonArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 110);
}

export async function listAdminPrograms({ search = "", status = "", careerPathId = "" } = {}) {
  const conditions = [];
  const params = [];

  if (status === "ACTIVE") conditions.push("p.is_active = 1");
  else if (status === "ARCHIVED") conditions.push("p.is_active = 0");

  if (careerPathId && /^\d+$/.test(String(careerPathId))) {
    conditions.push("p.career_path_id = ?");
    params.push(Number(careerPathId));
  }

  if (search && typeof search === "string" && search.trim()) {
    const like = `%${search.trim().slice(0, 80)}%`;
    conditions.push("(p.title LIKE ? OR p.slug LIKE ? OR cp.name LIKE ?)");
    params.push(like, like, like);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const [rows, careerPaths] = await Promise.all([
    query(
      `SELECT p.id, p.slug, p.title, p.description, p.category, p.category_label,
              p.price_idr, p.image_url, p.audience, p.skills, p.outcomes, p.benefits,
              p.career_path_id, p.is_active, p.updated_at,
              cp.name AS career_path_name,
              (SELECT COUNT(*) FROM program_stages ps WHERE ps.program_id = p.id) AS stage_count,
              (SELECT COUNT(*) FROM program_lessons pl JOIN program_stages ps ON ps.id = pl.stage_id WHERE ps.program_id = p.id) AS lesson_count,
              (SELECT COUNT(*) FROM program_quiz_questions pqq JOIN program_quizzes pq ON pq.id = pqq.quiz_id JOIN program_stages ps ON ps.id = pq.stage_id WHERE ps.program_id = p.id) AS question_count,
              (SELECT COUNT(*) FROM enrollments e WHERE e.program_id = p.id AND e.status IN ('ACTIVE','COMPLETED')) AS enrollment_count
       FROM programs p
       LEFT JOIN career_paths cp ON cp.id = p.career_path_id
       ${whereSql}
       ORDER BY p.is_active DESC, p.id ASC`,
      params
    ),
    query(`SELECT id, slug, name, is_active FROM career_paths ORDER BY id ASC`, []),
  ]);

  return {
    items: rows.map((r) => ({
      id: Number(r.id),
      slug: r.slug,
      title: r.title,
      description: r.description || "",
      category: r.category || "",
      categoryLabel: r.category_label || r.career_path_name || "",
      priceIdr: Number(r.price_idr ?? 0),
      imageUrl: r.image_url || "",
      audience: r.audience || "",
      skills: parseJsonArray(r.skills),
      outcomes: parseJsonArray(r.outcomes),
      benefits: parseJsonArray(r.benefits),
      careerPathId: r.career_path_id ? Number(r.career_path_id) : null,
      careerPathName: r.career_path_name || "Umum",
      isActive: Number(r.is_active) === 1,
      stats: {
        stages: Number(r.stage_count ?? 0),
        lessons: Number(r.lesson_count ?? 0),
        questions: Number(r.question_count ?? 0),
        enrollments: Number(r.enrollment_count ?? 0),
      },
    })),
    careerPaths: careerPaths.map((cp) => ({
      id: Number(cp.id),
      slug: cp.slug,
      name: cp.name,
      isActive: Number(cp.is_active) === 1,
    })),
  };
}

export async function getAdminProgramDetail(programId) {
  if (!/^\d+$/.test(String(programId))) return null;
  const pid = Number(programId);

  const [programRows, stageRows, lessonRows, quizRows, questionRows, optionRows] = await Promise.all([
    query(
      `SELECT p.*, cp.name AS career_path_name
       FROM programs p
       LEFT JOIN career_paths cp ON cp.id = p.career_path_id
       WHERE p.id = ? LIMIT 1`,
      [pid]
    ),
    query(
      `SELECT * FROM program_stages WHERE program_id = ? ORDER BY stage_number ASC, id ASC`,
      [pid]
    ),
    query(
      `SELECT pl.*
       FROM program_lessons pl
       JOIN program_stages ps ON ps.id = pl.stage_id
       WHERE ps.program_id = ?
       ORDER BY ps.stage_number ASC, pl.order_no ASC, pl.id ASC`,
      [pid]
    ),
    query(
      `SELECT pq.*,
              (SELECT COUNT(*) FROM program_stage_quiz_attempts qa WHERE qa.stage_id = pq.stage_id) AS attempt_count
       FROM program_quizzes pq
       JOIN program_stages ps ON ps.id = pq.stage_id
       WHERE ps.program_id = ?`,
      [pid]
    ),
    query(
      `SELECT pqq.*
       FROM program_quiz_questions pqq
       JOIN program_quizzes pq ON pq.id = pqq.quiz_id
       JOIN program_stages ps ON ps.id = pq.stage_id
       WHERE ps.program_id = ? AND COALESCE(pqq.is_active, 1) = 1
       ORDER BY pqq.order_no ASC, pqq.id ASC`,
      [pid]
    ),
    query(
      `SELECT pqo.*
       FROM program_quiz_options pqo
       JOIN program_quiz_questions pqq ON pqq.id = pqo.question_id
       JOIN program_quizzes pq ON pq.id = pqq.quiz_id
       JOIN program_stages ps ON ps.id = pq.stage_id
       WHERE ps.program_id = ?
       ORDER BY pqo.option_key ASC`,
      [pid]
    ),
  ]);

  const p = programRows[0];
  if (!p) return null;

  const optionsByQuestion = new Map();
  for (const opt of optionRows) {
    const qid = Number(opt.question_id);
    if (!optionsByQuestion.has(qid)) optionsByQuestion.set(qid, []);
    optionsByQuestion.get(qid).push({
      key: opt.option_key,
      text: opt.option_text,
    });
  }

  const questionsByQuiz = new Map();
  for (const q of questionRows) {
    const quizId = Number(q.quiz_id);
    if (!questionsByQuiz.has(quizId)) questionsByQuiz.set(quizId, []);
    questionsByQuiz.get(quizId).push({
      id: Number(q.id),
      questionCode: q.question_code,
      orderNo: Number(q.order_no),
      questionText: q.question_text,
      correctOptionKey: q.correct_option_key,
      options: optionsByQuestion.get(Number(q.id)) || [],
    });
  }

  const quizByStage = new Map();
  for (const quiz of quizRows) {
    quizByStage.set(Number(quiz.stage_id), {
      id: Number(quiz.id),
      quizCode: quiz.quiz_code,
      title: quiz.title,
      description: quiz.description || "",
      passingScore: Number(quiz.passing_score ?? 70),
      attemptCount: Number(quiz.attempt_count ?? 0),
      questions: questionsByQuiz.get(Number(quiz.id)) || [],
    });
  }

  const lessonsByStage = new Map();
  for (const l of lessonRows) {
    const sid = Number(l.stage_id);
    if (!lessonsByStage.has(sid)) lessonsByStage.set(sid, []);
    lessonsByStage.get(sid).push({
      id: Number(l.id),
      lessonCode: l.lesson_code,
      orderNo: Number(l.order_no),
      title: l.title,
      description: l.description || "",
      videoUrl: l.video_url || "",
      isRequired: Number(l.is_required) === 1,
      contentStatus: l.content_status || "PUBLISHED",
    });
  }

  return {
    id: Number(p.id),
    slug: p.slug,
    title: p.title,
    description: p.description || "",
    category: p.category || "",
    categoryLabel: p.category_label || "",
    priceIdr: Number(p.price_idr ?? 0),
    imageUrl: p.image_url || "",
    audience: p.audience || "",
    skills: parseJsonArray(p.skills),
    outcomes: parseJsonArray(p.outcomes),
    benefits: parseJsonArray(p.benefits),
    careerPathId: p.career_path_id ? Number(p.career_path_id) : null,
    careerPathName: p.career_path_name || "Umum",
    isActive: Number(p.is_active) === 1,
    stages: stageRows.map((s) => ({
      id: Number(s.id),
      stageCode: s.stage_code,
      stageNumber: Number(s.stage_number),
      level: s.level || "",
      title: s.title,
      goal: s.goal || "",
      lessons: lessonsByStage.get(Number(s.id)) || [],
      quiz: quizByStage.get(Number(s.id)) || null,
    })),
  };
}

export async function createAdminProgram({ actorId, body }) {
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (title.length < 3 || title.length > 160) {
    return { ok: false, status: 400, message: "Judul program harus 3–160 karakter." };
  }
  const slug = slugify(body.slug || title);
  if (!slug) {
    return { ok: false, status: 400, message: "Slug program tidak valid." };
  }
  const priceIdr = Number(body.priceIdr ?? 0);
  if (!Number.isInteger(priceIdr) || priceIdr < 0 || priceIdr > 100_000_000) {
    return { ok: false, status: 400, message: "Harga program harus berupa angka >= 0." };
  }
  const careerPathId = body.careerPathId && /^\d+$/.test(String(body.careerPathId)) ? Number(body.careerPathId) : null;
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const isActive = body.isActive === false ? 0 : 1;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [existing] = await conn.execute(`SELECT id FROM programs WHERE slug = ? LIMIT 1 FOR UPDATE`, [slug]);
    if (existing.length > 0) {
      await conn.rollback();
      return { ok: false, status: 409, message: "Slug program sudah digunakan." };
    }

    let categoryLabel = "Program Belajar";
    let category = "umum";
    if (careerPathId) {
      const [cp] = await conn.execute(`SELECT slug, name FROM career_paths WHERE id = ? LIMIT 1`, [careerPathId]);
      if (cp[0]) {
        category = cp[0].slug.slice(0, 40);
        categoryLabel = cp[0].name.slice(0, 80);
      }
    }

    const [res] = await conn.execute(
      `INSERT INTO programs
         (slug, title, description, category, category_label, price_idr, currency, image_url, audience, skills, outcomes, benefits, career_path_id, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 'IDR', ?, ?, CAST(? AS JSON), CAST(? AS JSON), CAST(? AS JSON), ?, ?)`,
      [
        slug,
        title,
        description,
        category,
        categoryLabel,
        priceIdr,
        typeof body.imageUrl === "string" ? body.imageUrl.trim().slice(0, 255) : null,
        typeof body.audience === "string" ? body.audience.trim().slice(0, 255) : null,
        JSON.stringify(Array.isArray(body.skills) ? body.skills : []),
        JSON.stringify(Array.isArray(body.outcomes) ? body.outcomes : []),
        JSON.stringify(Array.isArray(body.benefits) ? body.benefits : []),
        careerPathId,
        isActive,
      ]
    );

    const createdId = Number(res.insertId);
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_PROGRAM_CREATE",
      module: "PROGRAMS",
      targetType: "PROGRAM",
      targetId: createdId,
      after: { title, slug, priceIdr, careerPathId, isActive: isActive === 1 },
    });

    await conn.commit();
    return { ok: true, status: 201, programId: createdId };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

export async function updateAdminProgram({ actorId, programId, body }) {
  if (!/^\d+$/.test(String(programId))) return { ok: false, status: 400, message: "ID program tidak valid." };
  const pid = Number(programId);

  const [rows] = await pool.execute(`SELECT * FROM programs WHERE id = ? LIMIT 1`, [pid]);
  const current = rows[0];
  if (!current) return { ok: false, status: 404, message: "Program tidak ditemukan." };

  const nextTitle =
    typeof body.title === "string" && body.title.trim().length >= 3
      ? body.title.trim().slice(0, 160)
      : current.title;
  const nextDesc = typeof body.description === "string" ? body.description.trim() : current.description;
  const nextPrice =
    body.priceIdr !== undefined && Number.isInteger(Number(body.priceIdr)) && Number(body.priceIdr) >= 0
      ? Number(body.priceIdr)
      : Number(current.price_idr);
  const nextActive = typeof body.isActive === "boolean" ? (body.isActive ? 1 : 0) : Number(current.is_active);
  const nextCareerPathId =
    body.careerPathId !== undefined
      ? body.careerPathId && /^\d+$/.test(String(body.careerPathId))
        ? Number(body.careerPathId)
        : null
      : current.career_path_id;
  const nextImage =
    typeof body.imageUrl === "string" ? body.imageUrl.trim().slice(0, 255) : current.image_url;
  const nextAudience =
    typeof body.audience === "string" ? body.audience.trim().slice(0, 255) : current.audience;
  const nextSkills = Array.isArray(body.skills) ? body.skills.filter((s) => typeof s === "string" && s.trim()) : parseJsonArray(current.skills);
  const nextOutcomes = Array.isArray(body.outcomes) ? body.outcomes.filter((s) => typeof s === "string" && s.trim()) : parseJsonArray(current.outcomes);
  const nextBenefits = Array.isArray(body.benefits) ? body.benefits.filter((s) => typeof s === "string" && s.trim()) : parseJsonArray(current.benefits);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let nextCategory = current.category;
    let nextCategoryLabel = current.category_label;
    if (nextCareerPathId !== current.career_path_id) {
      if (nextCareerPathId) {
        const [cp] = await conn.execute(
          `SELECT slug, name FROM career_paths WHERE id = ? LIMIT 1`,
          [nextCareerPathId]
        );
        if (cp[0]) {
          nextCategory = cp[0].slug.slice(0, 40);
          nextCategoryLabel = cp[0].name.slice(0, 80);
        }
      } else {
        nextCategory = "umum";
        nextCategoryLabel = "Program Belajar";
      }
    }

    await conn.execute(
      `UPDATE programs
       SET title = ?, description = ?, category = ?, category_label = ?, price_idr = ?, is_active = ?, career_path_id = ?,
           image_url = ?, audience = ?,
           skills = CAST(? AS JSON), outcomes = CAST(? AS JSON), benefits = CAST(? AS JSON)
       WHERE id = ?`,
      [
        nextTitle,
        nextDesc,
        nextCategory,
        nextCategoryLabel,
        nextPrice,
        nextActive,
        nextCareerPathId,
        nextImage || null,
        nextAudience || null,
        JSON.stringify(nextSkills),
        JSON.stringify(nextOutcomes),
        JSON.stringify(nextBenefits),
        pid,
      ]
    );

    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_PROGRAM_UPDATE",
      module: "PROGRAMS",
      targetType: "PROGRAM",
      targetId: pid,
      before: { title: current.title, priceIdr: Number(current.price_idr), isActive: Number(current.is_active) === 1 },
      after: { title: nextTitle, priceIdr: nextPrice, isActive: nextActive === 1 },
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

export async function updateAdminStage({ actorId, stageId, body }) {
  if (!/^\d+$/.test(String(stageId))) return { ok: false, status: 400, message: "ID tahap tidak valid." };
  const sid = Number(stageId);
  const [rows] = await pool.execute(`SELECT * FROM program_stages WHERE id = ? LIMIT 1`, [sid]);
  const current = rows[0];
  if (!current) return { ok: false, status: 404, message: "Tahap tidak ditemukan." };

  const title = typeof body.title === "string" && body.title.trim() ? body.title.trim().slice(0, 160) : current.title;
  const goal = typeof body.goal === "string" ? body.goal.trim() : current.goal;
  const level = typeof body.level === "string" ? body.level.trim().slice(0, 40) : current.level;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute(`UPDATE program_stages SET title = ?, goal = ?, level = ? WHERE id = ?`, [
      title,
      goal,
      level,
      sid,
    ]);

    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_STAGE_UPDATE",
      module: "PROGRAMS",
      targetType: "PROGRAM_STAGE",
      targetId: sid,
      before: { title: current.title, level: current.level },
      after: { title, level },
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

export async function createOrUpdateAdminLesson({ actorId, stageId, lessonId, body }) {
  const title = typeof body?.title === "string" ? body.title.trim().slice(0, 160) : "";
  if (title.length < 2) return { ok: false, status: 400, message: "Judul materi minimal 2 karakter." };
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const videoUrl = typeof body.videoUrl === "string" ? body.videoUrl.trim().slice(0, 255) : null;
  const orderNo = Number.isInteger(Number(body.orderNo)) && Number(body.orderNo) > 0 ? Number(body.orderNo) : 1;
  const isRequired = body.isRequired === false ? 0 : 1;
  const contentStatus = ["PUBLISHED", "DRAFT", "PROPOSED"].includes(body.contentStatus)
    ? body.contentStatus
    : "PUBLISHED";

  if (lessonId) {
    if (!/^\d+$/.test(String(lessonId))) return { ok: false, status: 400, message: "ID materi tidak valid." };
    const lid = Number(lessonId);
    const [rows] = await pool.execute(`SELECT * FROM program_lessons WHERE id = ? LIMIT 1`, [lid]);
    const current = rows[0];
    if (!current) return { ok: false, status: 404, message: "Materi tidak ditemukan." };

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.execute(
        `UPDATE program_lessons
         SET title = ?, description = ?, video_url = ?, order_no = ?, is_required = ?, content_status = ?
         WHERE id = ?`,
        [title, description, videoUrl || null, orderNo, isRequired, contentStatus, lid]
      );

      await logAdminAuditWithConn(conn, {
        actorId,
        actorRole: "ADMIN",
        action: "ADMIN_LESSON_UPDATE",
        module: "PROGRAMS",
        targetType: "PROGRAM_LESSON",
        targetId: lid,
        before: { title: current.title, orderNo: current.order_no, contentStatus: current.content_status },
        after: { title, orderNo, contentStatus },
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

  if (!/^\d+$/.test(String(stageId))) return { ok: false, status: 400, message: "ID tahap tidak valid." };
  const sid = Number(stageId);
  const lessonCode = `LSN-${sid}-${Date.now().toString(36).toUpperCase()}`;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [res] = await conn.execute(
      `INSERT INTO program_lessons (lesson_code, stage_id, order_no, title, description, video_url, is_required, content_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [lessonCode, sid, orderNo, title, description, videoUrl || null, isRequired, contentStatus]
    );

    const createdId = Number(res.insertId);
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_LESSON_CREATE",
      module: "PROGRAMS",
      targetType: "PROGRAM_LESSON",
      targetId: createdId,
      after: { stageId: sid, title, orderNo, contentStatus },
    });
    await conn.commit();
    return { ok: true, status: 201, lessonId: createdId };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

export async function createOrUpdateAdminQuizQuestion({ actorId, quizId, questionId, body }) {
  const questionText = typeof body?.questionText === "string" ? body.questionText.trim() : "";
  if (questionText.length < 5) {
    return { ok: false, status: 400, message: "Pertanyaan quiz minimal 5 karakter." };
  }
  const options = Array.isArray(body?.options) ? body.options : [];
  if (options.length < 2) {
    return { ok: false, status: 400, message: "Minimal sediakan 2 pilihan jawaban." };
  }
  const validOptions = options
    .map((o) => ({
      key: String(o.key || "").trim().toUpperCase().slice(0, 10),
      text: String(o.text || "").trim(),
    }))
    .filter((o) => o.key && o.text);
  if (validOptions.length < 2) {
    return { ok: false, status: 400, message: "Setiap opsi jawaban harus memiliki teks." };
  }
  const correctKey = String(body.correctOptionKey || "").trim().toUpperCase();
  if (!validOptions.some((o) => o.key === correctKey)) {
    return { ok: false, status: 400, message: "Kunci jawaban benar harus sesuai salah satu opsi." };
  }
  const orderNo = Number.isInteger(Number(body.orderNo)) && Number(body.orderNo) > 0 ? Number(body.orderNo) : 1;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    let targetQuestionId = questionId ? Number(questionId) : null;
    let versionedFromId = null;
    let nextVersionNo = 1;

    if (targetQuestionId) {
      const [[qMeta]] = await conn.execute(
        `SELECT pqq.id, pqq.quiz_id, pqq.question_code, COALESCE(pqq.version_no, 1) AS version_no,
                (SELECT COUNT(*) FROM program_stage_quiz_attempts qa WHERE qa.stage_id = pq.stage_id) AS attempt_count
         FROM program_quiz_questions pqq
         JOIN program_quizzes pq ON pq.id = pqq.quiz_id
         WHERE pqq.id = ?
         LIMIT 1 FOR UPDATE`,
        [targetQuestionId]
      );
      if (!qMeta) {
        await conn.rollback();
        return { ok: false, status: 404, message: "Soal quiz tidak ditemukan." };
      }

      if (Number(qMeta.attempt_count ?? 0) > 0) {
        versionedFromId = targetQuestionId;
        nextVersionNo = Number(qMeta.version_no ?? 1) + 1;
        await conn.execute(
          `UPDATE program_quiz_questions SET is_active = 0 WHERE id = ?`,
          [targetQuestionId]
        );
        const qCode = `${qMeta.question_code}-v${nextVersionNo}`.slice(0, 100);
        const [insRes] = await conn.execute(
          `INSERT INTO program_quiz_questions
             (question_code, quiz_id, order_no, question_text, correct_option_key, version_no, is_active)
           VALUES (?, ?, ?, ?, ?, ?, 1)`,
          [qCode, Number(qMeta.quiz_id), orderNo, questionText, correctKey, nextVersionNo]
        );
        targetQuestionId = Number(insRes.insertId);
      } else {
        await conn.execute(
          `UPDATE program_quiz_questions
           SET question_text = ?, correct_option_key = ?, order_no = ?
           WHERE id = ?`,
          [questionText, correctKey, orderNo, targetQuestionId]
        );
        await conn.execute(`DELETE FROM program_quiz_options WHERE question_id = ?`, [targetQuestionId]);
      }
    } else {
      if (!/^\d+$/.test(String(quizId))) {
        await conn.rollback();
        return { ok: false, status: 400, message: "ID quiz tidak valid." };
      }
      const qCode = `Q-${quizId}-${Date.now().toString(36).toUpperCase()}`;
      const [res] = await conn.execute(
        `INSERT INTO program_quiz_questions (question_code, quiz_id, order_no, question_text, correct_option_key, version_no, is_active)
         VALUES (?, ?, ?, ?, ?, 1, 1)`,
        [qCode, Number(quizId), orderNo, questionText, correctKey]
      );
      targetQuestionId = Number(res.insertId);
    }

    for (const opt of validOptions) {
      await conn.execute(
        `INSERT INTO program_quiz_options (question_id, option_key, option_text) VALUES (?, ?, ?)`,
        [targetQuestionId, opt.key, opt.text]
      );
    }

    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: versionedFromId
        ? "ADMIN_QUIZ_QUESTION_VERSION"
        : questionId
          ? "ADMIN_QUIZ_QUESTION_UPDATE"
          : "ADMIN_QUIZ_QUESTION_CREATE",
      module: "PROGRAMS",
      targetType: "PROGRAM_QUIZ_QUESTION",
      targetId: targetQuestionId,
      after: {
        questionText,
        correctOptionKey: correctKey,
        optionCount: validOptions.length,
        versionNo: nextVersionNo,
        ...(versionedFromId ? { versionedFromId } : {}),
      },
    });

    await conn.commit();

    return { ok: true, status: questionId ? 200 : 201, questionId: targetQuestionId };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function deleteAdminQuizQuestion({ actorId, questionId }) {
  if (!/^\d+$/.test(String(questionId))) return { ok: false, status: 400, message: "ID soal tidak valid." };
  const qid = Number(questionId);

  const [rows] = await pool.execute(
    `SELECT pqq.id, pqq.question_text, pqq.quiz_id,
            (SELECT COUNT(*) FROM program_stage_quiz_attempts qa WHERE qa.stage_id = pq.stage_id) AS attempt_count
     FROM program_quiz_questions pqq
     JOIN program_quizzes pq ON pq.id = pqq.quiz_id
     WHERE pqq.id = ? LIMIT 1`,
    [qid]
  );
  const current = rows[0];
  if (!current) return { ok: false, status: 404, message: "Soal tidak ditemukan." };
  if (Number(current.attempt_count ?? 0) > 0) {
    return {
      ok: false,
      status: 409,
      message: "Soal tidak dapat dihapus karena quiz ini sudah memiliki histori pengerjaan peserta. Gunakan edit soal.",
    };
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute(`DELETE FROM program_quiz_options WHERE question_id = ?`, [qid]);
    await conn.execute(`DELETE FROM program_quiz_questions WHERE id = ?`, [qid]);
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_QUIZ_QUESTION_DELETE",
      module: "PROGRAMS",
      targetType: "PROGRAM_QUIZ_QUESTION",
      targetId: qid,
      before: { questionText: current.question_text },
    });
    await conn.commit();
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }

  return { ok: true, status: 200 };
}
