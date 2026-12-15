import "server-only";

import ExcelJS from "exceljs";

const REQUIRED_SHEETS = [
  "1_INFO_PROGRAM",
  "2_TAHAP_DAN_MATERI",
  "3_KUIS",
  "4_FINAL_PROJECT",
];

const VALID_STAGE_LEVELS = new Set([
  "Beginner",
  "Elementary",
  "Intermediate",
  "Advanced",
  "Capstone",
]);

const VALID_OPTION_KEYS = new Set(["A", "B", "C", "D"]);

function cellText(raw) {
  if (raw === null || raw === undefined) return "";
  if (typeof raw === "object") {
    if ("result" in raw && raw.result !== undefined && raw.result !== null) {
      return String(raw.result).trim();
    }
    if (Array.isArray(raw.richText)) {
      return raw.richText.map((item) => item?.text || "").join("").trim();
    }
    if (typeof raw.text === "string") return raw.text.trim();
    if (raw instanceof Date) return raw.toISOString();
  }
  return String(raw).trim();
}

function splitSemicolonList(value) {
  return String(value || "")
    .split(";")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseBoolFlag(value, defaultValue = true) {
  const norm = cellText(value).toUpperCase();
  if (!norm) return defaultValue;
  if (["YA", "YES", "TRUE", "1"].includes(norm)) return true;
  if (["TIDAK", "NO", "FALSE", "0"].includes(norm)) return false;
  return null;
}

function normalizeSubmissionMode(raw) {
  const norm = cellText(raw).toLowerCase();
  if (!norm || norm === "link atau upload file" || norm === "link_or_file") {
    return "LINK_OR_FILE";
  }
  if (norm === "hanya link" || norm === "link_only") {
    return "LINK_ONLY";
  }
  if (norm === "hanya upload file" || norm === "file_only") {
    return "FILE_ONLY";
  }
  return null;
}

function isValidUrlOrVideoPath(url) {
  if (!url) return true;
  if (url.startsWith("/api/videos/")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function parseAndValidateProgramWorkbook(buffer) {
  const errors = [];
  const warnings = [];

  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(buffer);
  } catch {
    return {
      ok: false,
      isValid: false,
      errors: ["File tidak dapat dibaca sebagai workbook Excel (.xlsx) yang valid."],
      warnings: [],
      summary: null,
      payload: null,
    };
  }

  const sheetMap = new Map();
  for (const ws of workbook.worksheets) {
    sheetMap.set(ws.name.trim(), ws);
  }

  for (const reqSheet of REQUIRED_SHEETS) {
    if (!sheetMap.has(reqSheet)) {
      errors.push(`Sheet wajib "${reqSheet}" tidak ditemukan pada file Excel.`);
    }
  }

  if (errors.length > 0) {
    return {
      ok: true,
      isValid: false,
      errors,
      warnings,
      summary: {
        stagesCount: 0,
        materialsCount: 0,
        quizzesCount: 0,
        questionsCount: 0,
        hasFinalProject: false,
        rubricCount: 0,
        rubricWeightTotal: 0,
      },
      payload: null,
    };
  }

  // 1. Parse 1_INFO_PROGRAM
  const wsInfo = sheetMap.get("1_INFO_PROGRAM");
  const infoFields = {};
  for (let r = 3; r <= Math.min(wsInfo.rowCount, 15); r++) {
    const label = cellText(wsInfo.getCell(r, 1).value).toLowerCase();
    const val = cellText(wsInfo.getCell(r, 2).value);
    if (!label) continue;
    if (label.includes("judul program")) infoFields.title = val;
    else if (label.includes("bidang pembelajaran")) infoFields.proposedCategory = val;
    else if (label.includes("level program")) infoFields.level = val;
    else if (label.includes("deskripsi program")) infoFields.description = val;
    else if (label.includes("target peserta")) infoFields.audience = val;
    else if (label.includes("skill")) infoFields.skillsRaw = val;
    else if (label.includes("tools")) infoFields.toolsRaw = val;
    else if (label.includes("capaian belajar") || label.includes("outcomes")) infoFields.outcomesRaw = val;
    else if (label.includes("catatan")) infoFields.mentorNotes = val;
  }

  const skills = splitSemicolonList(infoFields.skillsRaw);
  const tools = splitSemicolonList(infoFields.toolsRaw);
  const outcomes = splitSemicolonList(infoFields.outcomesRaw);

  if (!infoFields.title || infoFields.title.length < 3 || infoFields.title.length > 160) {
    errors.push("[1_INFO_PROGRAM] Judul Program wajib diisi (3–160 karakter).");
  }
  if (!infoFields.proposedCategory) {
    errors.push("[1_INFO_PROGRAM] Bidang Pembelajaran Usulan wajib diisi.");
  }
  if (!infoFields.level) {
    errors.push("[1_INFO_PROGRAM] Level Program wajib diisi.");
  }
  if (!infoFields.description || infoFields.description.length < 15) {
    errors.push("[1_INFO_PROGRAM] Deskripsi Program wajib diisi minimal 15 karakter.");
  }
  if (skills.length === 0) {
    errors.push("[1_INFO_PROGRAM] Skill yang Dipelajari minimal 1 item (pisahkan dengan titik koma ;).");
  }
  if (tools.length === 0) {
    errors.push("[1_INFO_PROGRAM] Tools yang Dibutuhkan minimal 1 item (pisahkan dengan titik koma ;).");
  }
  if (outcomes.length === 0) {
    errors.push("[1_INFO_PROGRAM] Capaian Belajar (Outcomes) minimal 1 item (pisahkan dengan titik koma ;).");
  }

  // 2. Parse 2_TAHAP_DAN_MATERI
  const wsMat = sheetMap.get("2_TAHAP_DAN_MATERI");
  const stagesMap = new Map();
  let totalMaterials = 0;

  for (let r = 4; r <= wsMat.rowCount; r++) {
    const rowVals = Array.from({ length: 9 }, (_, i) => cellText(wsMat.getCell(r, i + 1).value));
    if (rowVals.every((v) => v === "")) continue;

    const stageNumber = Number(rowVals[0]);
    const stageLevel = rowVals[1] || "Beginner";
    const stageTitle = rowVals[2];
    const stageGoal = rowVals[3];
    const orderNo = Number(rowVals[4]);
    const matTitle = rowVals[5];
    const matDesc = rowVals[6];
    const videoUrl = rowVals[7];
    const isRequired = parseBoolFlag(rowVals[8], true);

    if (!Number.isInteger(stageNumber) || stageNumber < 1 || stageNumber > 50) {
      errors.push(`[2_TAHAP_DAN_MATERI] Baris ${r}: Tahap Ke- harus berupa angka bulat minimal 1.`);
      continue;
    }
    if (!VALID_STAGE_LEVELS.has(stageLevel)) {
      errors.push(
        `[2_TAHAP_DAN_MATERI] Baris ${r}: Level Tahap "${stageLevel}" tidak valid (gunakan Beginner/Elementary/Intermediate/Advanced/Capstone).`
      );
    }
    if (!stageTitle || stageTitle.length > 160) {
      errors.push(`[2_TAHAP_DAN_MATERI] Baris ${r}: Judul Tahap wajib diisi (maks 160 karakter).`);
    }
    if (!stageGoal) {
      errors.push(`[2_TAHAP_DAN_MATERI] Baris ${r}: Goal / Tujuan Tahap wajib diisi.`);
    }
    if (!Number.isInteger(orderNo) || orderNo < 1) {
      errors.push(`[2_TAHAP_DAN_MATERI] Baris ${r}: Urutan Materi harus angka bulat minimal 1.`);
    }
    if (!matTitle || matTitle.length > 160) {
      errors.push(`[2_TAHAP_DAN_MATERI] Baris ${r}: Judul Materi wajib diisi (maks 160 karakter).`);
    }
    if (!matDesc) {
      errors.push(`[2_TAHAP_DAN_MATERI] Baris ${r}: Ringkasan Materi wajib diisi.`);
    }
    if (videoUrl && !isValidUrlOrVideoPath(videoUrl)) {
      errors.push(`[2_TAHAP_DAN_MATERI] Baris ${r}: Link Video tidak valid (${videoUrl}).`);
    }
    if (isRequired === null) {
      errors.push(`[2_TAHAP_DAN_MATERI] Baris ${r}: Kolom Wajib Selesai harus bernilai YA atau TIDAK.`);
    }

    if (!stagesMap.has(stageNumber)) {
      stagesMap.set(stageNumber, {
        stageNumber,
        level: stageLevel,
        title: stageTitle,
        goal: stageGoal,
        materials: [],
      });
    }
    const stageEntry = stagesMap.get(stageNumber);
    if (stageEntry.materials.some((m) => m.orderNo === orderNo)) {
      errors.push(`[2_TAHAP_DAN_MATERI] Baris ${r}: Urutan Materi ${orderNo} duplikat di Tahap ${stageNumber}.`);
    } else {
      stageEntry.materials.push({
        orderNo,
        title: matTitle,
        description: matDesc,
        videoUrl: videoUrl || null,
        isRequired: isRequired !== false,
      });
      totalMaterials += 1;
    }
  }

  const maxStageNumber = stagesMap.size > 0 ? Math.max(...stagesMap.keys()) : 0;
  if (stagesMap.size === 0) {
    errors.push("[2_TAHAP_DAN_MATERI] Minimal harus terdapat 1 tahapan pembelajaran.");
  } else {
    for (let s = 1; s <= maxStageNumber; s++) {
      const st = stagesMap.get(s);
      if (!st) {
        errors.push(`[2_TAHAP_DAN_MATERI] Tahap ${s} tidak ditemukan (nomor tahap harus berurutan 1 s.d. ${maxStageNumber}).`);
      } else if (st.materials.length === 0) {
        errors.push(`[2_TAHAP_DAN_MATERI] Tahap ${s} ("${st.title}") minimal harus memiliki 1 materi.`);
      }
    }
  }

  // 3. Parse 3_KUIS
  const wsQuiz = sheetMap.get("3_KUIS");
  const quizzesMap = new Map();
  let totalQuestions = 0;

  for (let r = 4; r <= wsQuiz.rowCount; r++) {
    const rowVals = Array.from({ length: 11 }, (_, i) => cellText(wsQuiz.getCell(r, i + 1).value));
    if (rowVals.every((v) => v === "")) continue;

    const stageNumber = Number(rowVals[0]);
    const quizTitle = rowVals[1];
    const passingScore = rowVals[2] ? Number(rowVals[2]) : 75;
    const orderNo = Number(rowVals[3]);
    const questionText = rowVals[4];
    const optionA = rowVals[5];
    const optionB = rowVals[6];
    const optionC = rowVals[7];
    const optionD = rowVals[8];
    const correctKey = rowVals[9].toUpperCase();
    const explanation = rowVals[10] || null;

    if (!Number.isInteger(stageNumber) || stageNumber < 1 || stageNumber > 50) {
      errors.push(`[3_KUIS] Baris ${r}: Tahap Ke- harus berupa angka bulat minimal 1.`);
      continue;
    }
    if (!stagesMap.has(stageNumber)) {
      errors.push(`[3_KUIS] Baris ${r}: Tahap ${stageNumber} tidak ditemukan pada sheet 2_TAHAP_DAN_MATERI.`);
      continue;
    }
    if (!quizTitle || quizTitle.length > 160) {
      errors.push(`[3_KUIS] Baris ${r}: Judul Kuis wajib diisi (maks 160 karakter).`);
    }
    if (!Number.isFinite(passingScore) || passingScore < 0 || passingScore > 100) {
      errors.push(`[3_KUIS] Baris ${r}: Nilai Lulus harus angka 0 s.d. 100.`);
    }
    if (!Number.isInteger(orderNo) || orderNo < 1) {
      errors.push(`[3_KUIS] Baris ${r}: No. Soal harus angka bulat minimal 1.`);
    }
    if (!questionText) {
      errors.push(`[3_KUIS] Baris ${r}: Pertanyaan wajib diisi.`);
    }
    if (!optionA || !optionB || !optionC || !optionD) {
      errors.push(`[3_KUIS] Baris ${r}: Opsi A, B, C, dan D wajib diisi lengkap.`);
    }
    if (!VALID_OPTION_KEYS.has(correctKey)) {
      errors.push(`[3_KUIS] Baris ${r}: Kunci Jawaban harus A, B, C, atau D.`);
    }

    if (!quizzesMap.has(stageNumber)) {
      quizzesMap.set(stageNumber, {
        stageNumber,
        title: quizTitle,
        passingScore: Math.round(passingScore),
        unlockNextStageOnPass: stageNumber < maxStageNumber,
        questions: [],
      });
    }
    const qEntry = quizzesMap.get(stageNumber);
    if (qEntry.questions.some((q) => q.orderNo === orderNo)) {
      errors.push(`[3_KUIS] Baris ${r}: No. Soal ${orderNo} duplikat pada Quiz Tahap ${stageNumber}.`);
    } else {
      qEntry.questions.push({
        orderNo,
        questionText,
        options: [
          { key: "A", text: optionA },
          { key: "B", text: optionB },
          { key: "C", text: optionC },
          { key: "D", text: optionD },
        ],
        correctOptionKey: correctKey,
        explanation,
      });
      totalQuestions += 1;
    }
  }

  if (quizzesMap.size === 0) {
    errors.push("[3_KUIS] Minimal harus terdapat 1 quiz pada program.");
  } else {
    for (const [sNum, qz] of quizzesMap.entries()) {
      if (qz.questions.length === 0) {
        errors.push(`[3_KUIS] Quiz Tahap ${sNum} minimal harus memiliki 1 pertanyaan.`);
      }
    }
    for (const sNum of stagesMap.keys()) {
      if (!quizzesMap.has(sNum)) {
        warnings.push(`[3_KUIS] Tahap ${sNum} tidak memiliki quiz.`);
      }
    }
  }

  // 4. Parse 4_FINAL_PROJECT
  const wsProj = sheetMap.get("4_FINAL_PROJECT");
  const projFields = {};
  let rubricHeaderRow = null;

  for (let r = 3; r <= wsProj.rowCount; r++) {
    const label = cellText(wsProj.getCell(r, 1).value).toLowerCase();
    const val = cellText(wsProj.getCell(r, 2).value);
    if (label === "no" && cellText(wsProj.getCell(r, 2).value).toLowerCase().includes("nama kriteria")) {
      rubricHeaderRow = r;
      break;
    }
    if (!label) continue;
    if (label.includes("judul final project")) projFields.title = val;
    else if (label.includes("brief")) projFields.brief = val;
    else if (label.includes("instruksi")) projFields.instructions = val;
    else if (label.includes("ketentuan pengumpulan")) projFields.submissionRules = val;
    else if (label.includes("cara pengumpulan")) projFields.submissionModeRaw = val;
    else if (label.includes("format file")) projFields.allowedExtensions = val;
    else if (label.includes("maksimal ukuran file")) projFields.maxFileMbRaw = val;
    else if (label.includes("link referensi")) projFields.referenceUrl = val;
    else if (label.includes("nilai minimum lulus")) projFields.passingScoreRaw = val;
  }

  const submissionMode = normalizeSubmissionMode(projFields.submissionModeRaw);
  const maxFileMb = projFields.maxFileMbRaw ? Number(projFields.maxFileMbRaw) : 5;
  const projectPassingScore = projFields.passingScoreRaw ? Number(projFields.passingScoreRaw) : 75;
  const allowedExtensions = (projFields.allowedExtensions || "pdf,zip")
    .split(",")
    .map((e) => e.trim().toLowerCase().replace(/^\./, ""))
    .filter(Boolean)
    .join(",");

  if (!projFields.title || projFields.title.length > 180) {
    errors.push("[4_FINAL_PROJECT] Judul Final Project wajib diisi (maks 180 karakter).");
  }
  if (!projFields.brief || projFields.brief.length < 15) {
    errors.push("[4_FINAL_PROJECT] Brief / Deskripsi Proyek wajib diisi minimal 15 karakter.");
  }
  if (!projFields.submissionRules) {
    errors.push("[4_FINAL_PROJECT] Ketentuan Pengumpulan wajib diisi.");
  }
  if (!submissionMode) {
    errors.push(
      "[4_FINAL_PROJECT] Cara Pengumpulan tidak valid (gunakan: Link atau Upload File / Hanya Link / Hanya Upload File)."
    );
  }
  if (!Number.isFinite(maxFileMb) || maxFileMb < 1 || maxFileMb > 50) {
    errors.push("[4_FINAL_PROJECT] Maksimal Ukuran File harus antara 1 s.d. 50 MB.");
  }
  if (!Number.isFinite(projectPassingScore) || projectPassingScore < 0 || projectPassingScore > 100) {
    errors.push("[4_FINAL_PROJECT] Nilai Minimum Lulus Final Project harus antara 0 s.d. 100.");
  }
  if (projFields.referenceUrl && !isValidUrlOrVideoPath(projFields.referenceUrl)) {
    errors.push("[4_FINAL_PROJECT] Link Referensi tidak valid.");
  }

  const rubrics = [];
  if (rubricHeaderRow) {
    for (let r = rubricHeaderRow + 1; r <= wsProj.rowCount; r++) {
      const colA = cellText(wsProj.getCell(r, 1).value);
      const colB = cellText(wsProj.getCell(r, 2).value);
      const colC = cellText(wsProj.getCell(r, 3).value);
      const colD = cellText(wsProj.getCell(r, 4).value);

      if (colA.toUpperCase().includes("TOTAL BOBOT")) break;
      if (!colA && !colB && !colC && !colD) continue;

      const position = Number(colA) || rubrics.length + 1;
      const weightPercent = Number(colD);

      if (!colB || colB.length > 140) {
        errors.push(`[4_FINAL_PROJECT] Rubrik baris ${r}: Nama Kriteria wajib diisi (maks 140 karakter).`);
      }
      if (!colC) {
        errors.push(`[4_FINAL_PROJECT] Rubrik baris ${r}: Deskripsi Kriteria wajib diisi.`);
      }
      if (!Number.isFinite(weightPercent) || weightPercent < 1 || weightPercent > 100) {
        errors.push(`[4_FINAL_PROJECT] Rubrik baris ${r}: Bobot (%) harus angka 1 s.d. 100.`);
      }

      rubrics.push({
        position,
        name: colB,
        description: colC,
        weightPercent: Math.round(weightPercent),
      });
    }
  }

  const rubricWeightTotal = rubrics.reduce((sum, item) => sum + (Number(item.weightPercent) || 0), 0);
  if (rubrics.length < 1) {
    errors.push(`[4_FINAL_PROJECT] Minimal harus terdapat 1 kriteria rubrik penilaian.`);
  }
  if (rubricWeightTotal !== 100) {
    errors.push(`[4_FINAL_PROJECT] Total bobot rubrik saat ini ${rubricWeightTotal}% (wajib tepat 100%).`);
  }

  const stages = Array.from(stagesMap.values())
    .sort((a, b) => a.stageNumber - b.stageNumber)
    .map((st) => {
      const qz = quizzesMap.get(st.stageNumber) || null;
      return {
        ...st,
        materials: [...st.materials].sort((a, b) => a.orderNo - b.orderNo),
        quiz: qz
          ? {
              ...qz,
              questions: [...qz.questions].sort((a, b) => a.orderNo - b.orderNo),
            }
          : null,
      };
    });

  const payload = {
    programInfo: {
      title: infoFields.title || "",
      proposedCategory: infoFields.proposedCategory || "",
      level: infoFields.level || "Pemula",
      description: infoFields.description || "",
      audience: infoFields.audience || "",
      skills,
      tools,
      outcomes,
      mentorNotes: infoFields.mentorNotes || "",
    },
    stages,
    finalProject: {
      title: projFields.title || "",
      brief: projFields.brief || "",
      instructions: projFields.instructions || null,
      submissionRules: projFields.submissionRules || "",
      submissionMode: submissionMode || "LINK_OR_FILE",
      allowedExtensions: allowedExtensions || "pdf,zip",
      maxFileMb: Math.round(maxFileMb),
      referenceUrl: projFields.referenceUrl || null,
      passingScore: Math.round(projectPassingScore),
      rubrics: rubrics.sort((a, b) => a.position - b.position),
    },
  };

  const summary = {
    stagesCount: stages.length,
    materialsCount: totalMaterials,
    quizzesCount: quizzesMap.size,
    questionsCount: totalQuestions,
    hasFinalProject: Boolean(projFields.title && projFields.brief),
    rubricCount: rubrics.length,
    rubricWeightTotal,
  };

  return {
    ok: true,
    isValid: errors.length === 0,
    errors,
    warnings,
    summary,
    payload,
  };
}
