import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import ExcelJS from "exceljs";

// Stub Next.js "server-only" marker for Node test runner
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only") {
      return {
        shortCircuit: true,
        url: "data:text/javascript,export default {};",
      };
    }
    return nextResolve(specifier, context);
  },
});

const { parseAndValidateProgramWorkbook } = await import(
  "../lib/program-submissions/excel-parser.js"
);

async function buildWorkbookBuffer({ stagesConfig, quizzesConfig, rubricsConfig }) {
  const wb = new ExcelJS.Workbook();

  const ws1 = wb.addWorksheet("1_INFO_PROGRAM");
  ws1.addRow(["FORM"]);
  ws1.addRow(["Field", "Isian", "Note"]);
  ws1.addRow(["Judul Program", "Program Uji Fleksibel", ""]);
  ws1.addRow(["Bidang Pembelajaran Usulan", "Cisco Networking", ""]);
  ws1.addRow(["Level Program", "Pemula", ""]);
  ws1.addRow(["Deskripsi Program", "Deskripsi lengkap program uji coba minimal lima belas karakter.", ""]);
  ws1.addRow(["Target Peserta", "Peserta umum", ""]);
  ws1.addRow(["Skill yang Dipelajari", "Networking; Routing", ""]);
  ws1.addRow(["Tools yang Dibutuhkan", "Cisco Packet Tracer", ""]);
  ws1.addRow(["Capaian Belajar (Outcomes)", "Mampu konfigurasi jaringan", ""]);

  const ws2 = wb.addWorksheet("2_TAHAP_DAN_MATERI");
  ws2.addRow(["BANNER"]);
  ws2.addRow(["Tahap Ke-", "Level Tahap", "Judul Tahap", "Goal", "Urutan", "Judul Materi", "Ringkasan", "Video", "Wajib"]);
  ws2.addRow(["hint"]);
  for (const st of stagesConfig) {
    for (let m = 1; m <= st.materialCount; m++) {
      ws2.addRow([
        st.stageNumber,
        "Beginner",
        `Tahap ${st.stageNumber}`,
        `Goal tahap ${st.stageNumber}`,
        m,
        `Materi ${st.stageNumber}.${m}`,
        `Ringkasan materi ${st.stageNumber}.${m}`,
        "/api/videos/video1",
        "YA",
      ]);
    }
  }

  const ws3 = wb.addWorksheet("3_KUIS");
  ws3.addRow(["BANNER"]);
  ws3.addRow(["Tahap", "Judul", "Lulus", "No", "Tanya", "A", "B", "C", "D", "Kunci", "Bahasan"]);
  ws3.addRow(["hint"]);
  for (const qz of quizzesConfig) {
    for (let q = 1; q <= qz.questionCount; q++) {
      ws3.addRow([
        qz.stageNumber,
        `Quiz Tahap ${qz.stageNumber}`,
        75,
        q,
        `Pertanyaan ${qz.stageNumber}.${q}?`,
        "Opsi A",
        "Opsi B",
        "Opsi C",
        "Opsi D",
        "A",
        "Pembahasan opsional",
      ]);
    }
  }

  const ws4 = wb.addWorksheet("4_FINAL_PROJECT");
  ws4.addRow(["BANNER"]);
  ws4.addRow(["Field", "Isian", "Ket", ""]);
  ws4.addRow(["Judul Final Project", "Proyek Akhir Uji", "", ""]);
  ws4.addRow(["Brief / Deskripsi Proyek", "Bangun simulasi jaringan kantor menggunakan Packet Tracer dengan dokumentasi.", "", ""]);
  ws4.addRow(["Instruksi Pengerjaan", "", "", ""]);
  ws4.addRow(["Ketentuan Pengumpulan", "Kumpulkan file pkt dan PDF laporan.", "", ""]);
  ws4.addRow(["Cara Pengumpulan", "Link atau Upload File", "", ""]);
  ws4.addRow(["Format File Diizinkan", "pdf,zip", "", ""]);
  ws4.addRow(["Maksimal Ukuran File (MB)", 5, "", ""]);
  ws4.addRow(["Link Referensi", "", "", ""]);
  ws4.addRow(["Nilai Minimum Lulus", 75, "", ""]);
  ws4.addRow([]);
  ws4.addRow(["RUBRIK"]);
  ws4.addRow(["No", "Nama Kriteria Penilaian", "Deskripsi Indikator Penilaian", "Bobot (%)"]);
  rubricsConfig.forEach((r, idx) => {
    ws4.addRow([idx + 1, r.name, r.description, r.weight]);
  });
  ws4.addRow(["TOTAL BOBOT RUBRIK (WAJIB = 100%)", "", "", 100]);

  return Buffer.from(await wb.xlsx.writeBuffer());
}

test("1. Program standar 5 tahap dan 25 materi dari template resmi lolos validasi", async () => {
  const buf = fs.readFileSync(
    path.join(process.cwd(), "public", "templates", "BAKATKITA_PROGRAM_TEMPLATE.xlsx")
  );
  const res = await parseAndValidateProgramWorkbook(buf);
  assert.equal(res.ok, true);
  assert.equal(res.isValid, true, res.errors.join("; "));
  assert.equal(res.summary.stagesCount, 5);
  assert.equal(res.summary.materialsCount, 25);
  assert.equal(res.summary.quizzesCount, 5);
  assert.equal(res.summary.questionsCount, 25);
});

test("2. Program dengan lebih dari 5 tahap (7 tahap) lolos validasi dan unlockNextStageOnPass dinamis", async () => {
  const stagesConfig = Array.from({ length: 7 }, (_, i) => ({ stageNumber: i + 1, materialCount: 2 }));
  const quizzesConfig = Array.from({ length: 7 }, (_, i) => ({ stageNumber: i + 1, questionCount: 2 }));
  const buf = await buildWorkbookBuffer({
    stagesConfig,
    quizzesConfig,
    rubricsConfig: [
      { name: "Kriteria 1", description: "Deskripsi kriteria 1", weight: 50 },
      { name: "Kriteria 2", description: "Deskripsi kriteria 2", weight: 50 },
    ],
  });
  const res = await parseAndValidateProgramWorkbook(buf);
  assert.equal(res.isValid, true, res.errors.join("; "));
  assert.equal(res.summary.stagesCount, 7);
  assert.equal(res.summary.materialsCount, 14);
  assert.equal(res.payload.stages[5].quiz.unlockNextStageOnPass, true);
  assert.equal(res.payload.stages[6].quiz.unlockNextStageOnPass, false);
});

test("3. Program dengan jumlah materi per tahap berbeda (3, 6, 2) lolos validasi", async () => {
  const buf = await buildWorkbookBuffer({
    stagesConfig: [
      { stageNumber: 1, materialCount: 3 },
      { stageNumber: 2, materialCount: 6 },
      { stageNumber: 3, materialCount: 2 },
    ],
    quizzesConfig: [
      { stageNumber: 1, questionCount: 3 },
      { stageNumber: 2, questionCount: 3 },
      { stageNumber: 3, questionCount: 3 },
    ],
    rubricsConfig: [{ name: "Kriteria Tunggal", description: "Deskripsi lengkap", weight: 100 }],
  });
  const res = await parseAndValidateProgramWorkbook(buf);
  assert.equal(res.isValid, true, res.errors.join("; "));
  assert.equal(res.summary.stagesCount, 3);
  assert.equal(res.summary.materialsCount, 11);
});

test("4. Program dengan jumlah quiz dan pertanyaan berbeda (4 tahap, 3 quiz: 3, 7, 4 soal) lolos validasi", async () => {
  const buf = await buildWorkbookBuffer({
    stagesConfig: [
      { stageNumber: 1, materialCount: 2 },
      { stageNumber: 2, materialCount: 2 },
      { stageNumber: 3, materialCount: 2 },
      { stageNumber: 4, materialCount: 2 },
    ],
    quizzesConfig: [
      { stageNumber: 1, questionCount: 3 },
      { stageNumber: 2, questionCount: 7 },
      { stageNumber: 4, questionCount: 4 },
    ],
    rubricsConfig: [
      { name: "K1", description: "D1", weight: 40 },
      { name: "K2", description: "D2", weight: 35 },
      { name: "K3", description: "D3", weight: 25 },
    ],
  });
  const res = await parseAndValidateProgramWorkbook(buf);
  assert.equal(res.isValid, true, res.errors.join("; "));
  assert.equal(res.summary.quizzesCount, 3);
  assert.equal(res.summary.questionsCount, 14);
  assert.ok(res.warnings.some((w) => w.includes("Tahap 3 tidak memiliki quiz")));
});

test("5. Workbook dengan relasi tidak valid (quiz merujuk tahap yang tidak ada) ditolak", async () => {
  const buf = await buildWorkbookBuffer({
    stagesConfig: [
      { stageNumber: 1, materialCount: 2 },
      { stageNumber: 2, materialCount: 2 },
    ],
    quizzesConfig: [
      { stageNumber: 1, questionCount: 2 },
      { stageNumber: 9, questionCount: 2 },
    ],
    rubricsConfig: [{ name: "K1", description: "D1", weight: 100 }],
  });
  const res = await parseAndValidateProgramWorkbook(buf);
  assert.equal(res.isValid, false);
  assert.ok(res.errors.some((e) => e.includes("Tahap 9 tidak ditemukan")));
});

test("6. Rubrik dengan total bobot bukan 100% ditolak", async () => {
  const buf = await buildWorkbookBuffer({
    stagesConfig: [{ stageNumber: 1, materialCount: 2 }],
    quizzesConfig: [{ stageNumber: 1, questionCount: 2 }],
    rubricsConfig: [
      { name: "K1", description: "D1", weight: 40 },
      { name: "K2", description: "D2", weight: 40 },
    ],
  });
  const res = await parseAndValidateProgramWorkbook(buf);
  assert.equal(res.isValid, false);
  assert.ok(res.errors.some((e) => e.includes("80%") && e.includes("100%")));
});
