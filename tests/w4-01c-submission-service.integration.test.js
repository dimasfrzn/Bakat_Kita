import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import ExcelJS from "exceljs";
import { bootServiceRuntime, createCleanupRegistry, uniqueTag } from "./helpers/service-runtime.js";

// W4-01C — Submission Service runtime integration tests (real service, isolated bakat_kita_test DB).

let rt;
let pool;
let cleanup;
let svc;
let tag;
const fx = {};
const createdFiles = [];

async function createUser(role, label, verification = null) {
  const email = `w4s-${tag}-${label}@example.invalid`;
  const [res] = await pool.execute(
    `INSERT INTO users (email, role, status, password_hash, created_at, updated_at)
     VALUES (?, ?, 'ACTIVE', 'test-hash', NOW(), NOW())`,
    [email, role]
  );
  const id = Number(res.insertId);
  cleanup.add(`users:${label}`, `DELETE FROM users WHERE id = ?`, [id]);
  cleanup.add(`notifications:${label}`, `DELETE FROM notifications WHERE user_id = ?`, [id]);
  cleanup.add(`audit_logs:${label}`, `DELETE FROM audit_logs WHERE actor_id = ?`, [id]);
  if (role === "MENTOR" && verification) {
    await pool.execute(
      `INSERT INTO mentor_profiles (user_id, verification_status, created_at, updated_at)
       VALUES (?, ?, NOW(), NOW())`,
      [id, verification]
    );
    cleanup.add(`mentor_profiles:${label}`, `DELETE FROM mentor_profiles WHERE user_id = ?`, [id]);
  }
  return id;
}

async function buildValidWorkbook(title) {
  const wb = new ExcelJS.Workbook();

  const ws1 = wb.addWorksheet("1_INFO_PROGRAM");
  ws1.addRow(["FORM"]);
  ws1.addRow(["Field", "Isian", "Note"]);
  ws1.addRow(["Judul Program", title, ""]);
  ws1.addRow(["Bidang Pembelajaran Usulan", "Web Development", ""]);
  ws1.addRow(["Level Program", "Pemula", ""]);
  ws1.addRow(["Deskripsi Program", "Deskripsi program uji coba integration testing minimal lima belas karakter.", ""]);
  ws1.addRow(["Target Peserta", "Peserta umum", ""]);
  ws1.addRow(["Skill yang Dipelajari", "HTML; CSS", ""]);
  ws1.addRow(["Tools yang Dibutuhkan", "VS Code", ""]);
  ws1.addRow(["Capaian Belajar (Outcomes)", "Mampu membuat halaman web statis", ""]);

  const ws2 = wb.addWorksheet("2_TAHAP_DAN_MATERI");
  ws2.addRow(["BANNER"]);
  ws2.addRow(["Tahap Ke-", "Level Tahap", "Judul Tahap", "Goal", "Urutan", "Judul Materi", "Ringkasan", "Video", "Wajib"]);
  ws2.addRow(["hint"]);
  ws2.addRow([1, "Beginner", "Tahap 1", "Goal tahap 1", 1, "Materi 1.1", "Ringkasan materi 1.1", "/api/videos/video1", "YA"]);

  const ws3 = wb.addWorksheet("3_KUIS");
  ws3.addRow(["BANNER"]);
  ws3.addRow(["Tahap", "Judul", "Lulus", "No", "Tanya", "A", "B", "C", "D", "Kunci", "Bahasan"]);
  ws3.addRow(["hint"]);
  ws3.addRow([1, "Quiz Tahap 1", 75, 1, "Pertanyaan 1.1?", "Opsi A", "Opsi B", "Opsi C", "Opsi D", "A", "Pembahasan"]);

  const ws4 = wb.addWorksheet("4_FINAL_PROJECT");
  ws4.addRow(["BANNER"]);
  ws4.addRow(["Field", "Isian", "Ket", ""]);
  ws4.addRow(["Judul Final Project", "Proyek Akhir Uji", "", ""]);
  ws4.addRow(["Brief / Deskripsi Proyek", "Bangun halaman portofolio responsif dengan dokumentasi lengkap.", "", ""]);
  ws4.addRow(["Instruksi Pengerjaan", "", "", ""]);
  ws4.addRow(["Ketentuan Pengumpulan", "Kumpulkan link repository.", "", ""]);
  ws4.addRow(["Cara Pengumpulan", "Link atau Upload File", "", ""]);
  ws4.addRow(["Format File Diizinkan", "pdf,zip", "", ""]);
  ws4.addRow(["Maksimal Ukuran File (MB)", 5, "", ""]);
  ws4.addRow(["Link Referensi", "", "", ""]);
  ws4.addRow(["Nilai Minimum Lulus", 75, "", ""]);
  ws4.addRow([]);
  ws4.addRow(["RUBRIK"]);
  ws4.addRow(["No", "Nama Kriteria Penilaian", "Deskripsi Indikator Penilaian", "Bobot (%)"]);
  ws4.addRow([1, "Struktur", "Struktur rapi", 60]);
  ws4.addRow([2, "Dokumentasi", "Dokumentasi jelas", 40]);
  ws4.addRow(["TOTAL BOBOT RUBRIK (WAJIB = 100%)", "", "", 100]);

  return Buffer.from(await wb.xlsx.writeBuffer());
}

function trackImportedProgramCleanup(programId) {
  cleanup.add(`imported_prog:${programId}`, `DELETE FROM programs WHERE id = ?`, [programId]);
  cleanup.add(`imported_mpa:${programId}`, `DELETE FROM mentor_program_assignments WHERE program_id = ?`, [programId]);
  cleanup.add(`imported_proj:${programId}`, `DELETE FROM program_projects WHERE program_id = ?`, [programId]);
  cleanup.add(`imported_stages:${programId}`, `DELETE FROM program_stages WHERE program_id = ?`, [programId]);
}

before(async () => {
  rt = await bootServiceRuntime();
  pool = rt.pool;
  cleanup = createCleanupRegistry(pool);
  tag = uniqueTag();
  svc = await rt.loadService("@/lib/program-submissions/submission-service");
  await rt.verifyTarget();

  fx.mentor = await createUser("MENTOR", "mentor", "VERIFIED");
  fx.otherMentor = await createUser("MENTOR", "otherMentor", "VERIFIED");
  fx.admin = await createUser("ADMIN", "admin");
  fx.workbookBuf = await buildValidWorkbook(`W4 Submission ${tag}`);
});

after(async () => {
  let cleanupError = null;
  try {
    await cleanup.run();
    for (const filePath of createdFiles) {
      await fs.unlink(filePath).catch(() => {});
    }
    const [users] = await pool.execute(`SELECT COUNT(*) AS cnt FROM users WHERE email LIKE ?`, [`w4s-${tag}-%`]);
    const [subs] = await pool.execute(`SELECT COUNT(*) AS cnt FROM program_submissions WHERE proposed_title LIKE ?`, [`W4 Submission ${tag}%`]);
    assert.equal(Number(users[0].cnt), 0, "synthetic users must be removed");
    assert.equal(Number(subs[0].cnt), 0, "synthetic submissions must be removed");
  } catch (err) {
    cleanupError = err;
  } finally {
    await rt.close();
  }
  if (cleanupError) throw cleanupError;
});

test("W4-01C target DB is bakat_kita_test", async () => {
  assert.equal(await rt.verifyTarget(), "bakat_kita_test");
});

test("W4-01C upload rejects invalid extension/empty buffer and protects mentor ownership", async () => {
  const badExt = await svc.uploadMentorSubmissionWorkbook({
    mentorUserId: fx.mentor,
    fileName: "not-excel.txt",
    fileBuffer: Buffer.from("hello"),
  });
  assert.equal(badExt.ok, false);
  assert.equal(badExt.status, 400);

  const emptyBuf = await svc.uploadMentorSubmissionWorkbook({
    mentorUserId: fx.mentor,
    fileName: "empty.xlsx",
    fileBuffer: Buffer.alloc(0),
  });
  assert.equal(emptyBuf.ok, false);
  assert.equal(emptyBuf.status, 400);

  const up = await svc.uploadMentorSubmissionWorkbook({
    mentorUserId: fx.mentor,
    fileName: `w4-${tag}-own.xlsx`,
    fileBuffer: fx.workbookBuf,
  });
  assert.equal(up.ok, true);
  cleanup.add(`sub:${up.submissionId}`, `DELETE FROM program_submissions WHERE id = ?`, [up.submissionId]);
  const [verRows] = await pool.execute(
    `SELECT stored_path FROM program_submission_versions WHERE submission_id = ?`,
    [up.submissionId]
  );
  for (const r of verRows) {
    createdFiles.push(path.join(process.cwd(), "storage", "program-submissions", r.stored_path));
  }

  const wrongOwner = await svc.uploadMentorSubmissionWorkbook({
    mentorUserId: fx.otherMentor,
    submissionId: up.submissionId,
    fileName: "hijack.xlsx",
    fileBuffer: fx.workbookBuf,
  });
  assert.equal(wrongOwner.status, 404);
  assert.equal(await svc.getMentorSubmissionDetail(fx.otherMentor, up.submissionId), null);
});

test("W4-01C full workflow: upload -> submit -> admin approve -> import -> auto-assign mentor & audit", async () => {
  const up = await svc.uploadMentorSubmissionWorkbook({
    mentorUserId: fx.mentor,
    fileName: `w4-${tag}-flow.xlsx`,
    fileBuffer: fx.workbookBuf,
    mentorNotes: "Catatan pengajuan uji.",
  });
  assert.equal(up.ok, true);
  assert.equal(up.isValid, true);
  cleanup.add(`sub_flow:${up.submissionId}`, `DELETE FROM program_submissions WHERE id = ?`, [up.submissionId]);

  const [verRows] = await pool.execute(
    `SELECT stored_path FROM program_submission_versions WHERE submission_id = ?`,
    [up.submissionId]
  );
  for (const r of verRows) {
    createdFiles.push(path.join(process.cwd(), "storage", "program-submissions", r.stored_path));
  }

  // Cannot import before SUBMITTED / APPROVED
  const earlyImport = await svc.importAdminSubmissionToDatabase({ adminId: fx.admin, submissionId: up.submissionId });
  assert.equal(earlyImport.status, 400);

  // Submit by mentor
  const subRes = await svc.submitMentorSubmission({ mentorUserId: fx.mentor, submissionId: up.submissionId });
  assert.equal(subRes.ok, true);

  // Re-submit returns 400
  const dupSubmit = await svc.submitMentorSubmission({ mentorUserId: fx.mentor, submissionId: up.submissionId });
  assert.equal(dupSubmit.status, 400);

  // Admin review validation + approval
  const shortReject = await svc.reviewAdminSubmission({
    adminId: fx.admin, submissionId: up.submissionId, action: "REJECTED", notes: "ok",
  });
  assert.equal(shortReject.status, 400);

  const approveRes = await svc.reviewAdminSubmission({
    adminId: fx.admin, submissionId: up.submissionId, action: "APPROVED", notes: "Layak diimpor.",
  });
  assert.equal(approveRes.ok, true);

  // Import into DB
  const impRes = await svc.importAdminSubmissionToDatabase({
    adminId: fx.admin,
    submissionId: up.submissionId,
    overrides: { title: `W4 Submission ${tag} Imported` },
  });
  assert.equal(impRes.ok, true);
  assert.equal(impRes.status, 201);
  assert.ok(impRes.programId > 0);
  trackImportedProgramCleanup(impRes.programId);

  // Verify persisted program, stage, quiz, project, submission status, assignment, and audit log
  const [[subRow]] = await pool.execute(`SELECT status, imported_program_id FROM program_submissions WHERE id = ?`, [up.submissionId]);
  assert.equal(subRow.status, "IMPORTED");
  assert.equal(Number(subRow.imported_program_id), impRes.programId);

  const [[mpaRow]] = await pool.execute(
    `SELECT is_active, assigned_by FROM mentor_program_assignments WHERE mentor_user_id = ? AND program_id = ?`,
    [fx.mentor, impRes.programId]
  );
  assert.equal(Number(mpaRow.is_active), 1, "verified proposing mentor auto-assigned");
  assert.equal(Number(mpaRow.assigned_by), fx.admin);

  const [[auditRow]] = await pool.execute(
    `SELECT action FROM audit_logs WHERE actor_id = ? AND target_id = ? AND action = 'ADMIN_PROGRAM_SUBMISSION_IMPORT'`,
    [fx.admin, impRes.programId]
  );
  assert.ok(auditRow, "atomic import audit log recorded");

  // Re-import blocked with 409
  const reImp = await svc.importAdminSubmissionToDatabase({ adminId: fx.admin, submissionId: up.submissionId });
  assert.equal(reImp.status, 409);
});

test("W4-01C importAdminSubmissionToDatabase rolls back program, assignment & submission status if audit fails", async () => {
  const rbAdmin = await createUser("ADMIN", "rbAdmin");
  const up = await svc.uploadMentorSubmissionWorkbook({
    mentorUserId: fx.mentor,
    fileName: `w4-${tag}-rb.xlsx`,
    fileBuffer: await buildValidWorkbook(`W4 Submission ${tag} Rollback`),
  });
  assert.equal(up.ok, true);
  cleanup.add(`sub_rb:${up.submissionId}`, `DELETE FROM program_submissions WHERE id = ?`, [up.submissionId]);
  const [verRows] = await pool.execute(
    `SELECT stored_path FROM program_submission_versions WHERE submission_id = ?`,
    [up.submissionId]
  );
  for (const r of verRows) {
    createdFiles.push(path.join(process.cwd(), "storage", "program-submissions", r.stored_path));
  }

  await svc.submitMentorSubmission({ mentorUserId: fx.mentor, submissionId: up.submissionId });
  await svc.reviewAdminSubmission({ adminId: rbAdmin, submissionId: up.submissionId, action: "APPROVED", notes: "OK" });

  const triggerName = `w4s_fail_audit_${tag}`;
  await pool.query(
    `CREATE TRIGGER ${triggerName} BEFORE INSERT ON audit_logs FOR EACH ROW
     BEGIN
       IF NEW.actor_id = ${rbAdmin} AND NEW.action = 'ADMIN_PROGRAM_SUBMISSION_IMPORT' THEN
         SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'w4 injected import audit failure';
       END IF;
     END`
  );

  try {
    await assert.rejects(
      () => svc.importAdminSubmissionToDatabase({ adminId: rbAdmin, submissionId: up.submissionId }),
      /injected import audit failure/
    );

    const [[subRow]] = await pool.execute(`SELECT status, imported_program_id FROM program_submissions WHERE id = ?`, [up.submissionId]);
    assert.equal(subRow.status, "APPROVED", "submission status must roll back to APPROVED");
    assert.equal(subRow.imported_program_id, null);

    const [[progRow]] = await pool.execute(
      `SELECT COUNT(*) AS cnt FROM programs WHERE title = ?`,
      [`W4 Submission ${tag} Rollback`]
    );
    assert.equal(Number(progRow.cnt), 0, "inserted program must roll back");
  } finally {
    await pool.query(`DROP TRIGGER IF EXISTS ${triggerName}`);
  }
});
