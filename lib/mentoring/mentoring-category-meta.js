export const CATEGORY_DETAILS_MAP = {
  CAREER_CONSULTATION: {
    slug: "career-consultation",
    detailBanner: "/images/mentoring/pricing-career-consultation.png",
    focusLabel: "Pemetaan Arah & Strategi Karier",
    deliverableLabel: "Roadmap 1–3 Bulan & Catatan Sesi",
    bannerHighlights: [
      "Evaluasi profil & hasil asesmen RIASEC",
      "Penentuan target posisi yang realistis",
      "Prioritas pengembangan skill 1–3 bulan",
    ],
    tagline: "Susun arah karier yang terukur bersama praktisi industri.",
    suitableFor: [
      "Peserta yang ingin memetakan transisi bidang atau peran target karier yang paling sesuai",
      "Fresh graduate atau career switcher yang membutuhkan strategi pengembangan kompetensi",
      "Peserta yang ingin mendiskusikan hasil Career Discovery dan rencana pengembangan diri",
    ],
    outcomes: [
      "Pemetaan arah karier dan posisi target yang realistis dengan profil Anda",
      "Prioritas kompetensi dan strategi pengembangan skill dalam 1–3 bulan ke depan",
      "Rekomendasi langkah lanjutan serta catatan sesi tertulis pasca-konsultasi",
    ],
  },
  PROJECT_MENTORING: {
    slug: "project-mentoring",
    detailBanner: "/images/mentoring/pricing-project-mentoring.png",
    focusLabel: "Review Teknis & Kualitas Portfolio",
    deliverableLabel: "Audit Kode & Action Items Teknis",
    bannerHighlights: [
      "Bedah arsitektur & struktur project nyata",
      "Bantuan debugging langsung bersama praktisi",
      "Standarisasi portfolio agar siap recruiter",
    ],
    tagline: "Bimbingan teknis dan evaluasi kualitas project bersama praktisi.",
    suitableFor: [
      "Peserta yang sedang mengerjakan Final Project LMS dan membutuhkan arahan teknis langsung",
      "Developer atau builder yang menghadapi kendala arsitektur, struktur kode, atau debugging",
      "Peserta yang ingin memastikan kualitas portfolio project siap ditunjukkan ke recruiter",
    ],
    outcomes: [
      "Review arsitektur, struktur project, dan evaluasi kualitas kode secara menyeluruh",
      "Bantuan debugging serta penyelesaian masalah teknis yang menghambat progres",
      "Evaluasi portfolio project dan rekomendasi pengembangan project berikutnya",
    ],
  },
  HUMAN_CV_REVIEW: {
    slug: "human-cv-review",
    detailBanner: "/images/mentoring/pricing-human-cv-review.png",
    focusLabel: "Audit CV & Portfolio oleh Praktisi",
    deliverableLabel: "Checklist Revisi CV Terarah",
    bannerHighlights: [
      "Audit struktur, diksi & dampak pengalaman CV",
      "Penyesuaian terhadap target posisi & ATS",
      "Review portfolio & pendalaman hasil CV AI",
    ],
    tagline: "Evaluasi CV dan portfolio secara langsung bersama mentor praktisi.",
    suitableFor: [
      "Peserta yang ingin mengevaluasi struktur, isi CV, dan portfolio langsung dengan praktisi",
      "Kandidat yang ingin memastikan pengalaman dan kompetensi relevan dengan target pekerjaan",
      "Peserta yang telah mencoba Review CV AI dan ingin pendalaman langsung (termasuk dalam layanan ini tanpa biaya tambahan)",
    ],
    outcomes: [
      "Evaluasi menyeluruh struktur, isi CV, review portfolio, dan relevansi pengalaman Anda",
      "Rekomendasi perbaikan CV yang spesifik serta penyesuaian terhadap target pekerjaan",
      "Checklist revisi konkret dalam catatan sesi sebagai bagian penuh dari layanan ini",
    ],
  },
  INTERVIEW_PREP: {
    slug: "interview-prep",
    detailBanner: "/images/mentoring/pricing-interview-prep.png",
    focusLabel: "Mock Interview & Feedback Real-Time",
    deliverableLabel: "Evaluasi Jawaban & Panduan STAR",
    bannerHighlights: [
      "Simulasi HR, user & technical interview",
      "Evaluasi struktur penyampaian jawaban",
      "Feedback komunikasi & kepercayaan diri",
    ],
    tagline: "Simulasi wawancara kerja dan evaluasi jawaban secara real-time.",
    suitableFor: [
      "Kandidat yang bersiap menghadapi wawancara kerja (HR, user, maupun technical interview)",
      "Peserta yang ingin melatih pertanyaan wawancara umum maupun pertanyaan sesuai target pekerjaan",
      "Pencari kerja yang ingin meningkatkan kejelasan komunikasi dan kepercayaan diri saat wawancara",
    ],
    outcomes: [
      "Simulasi wawancara kerja (mock interview) dan evaluasi jawaban peserta secara langsung",
      "Feedback komunikasi, struktur penyampaian jawaban, dan penguasaan studi kasus",
      "Rekomendasi peningkatan kepercayaan diri serta kesiapan wawancara di catatan sesi",
    ],
  },
};

export function categoryCodeToSlug(code) {
  const upper = String(code || "").trim().toUpperCase();
  if (CATEGORY_DETAILS_MAP[upper]?.slug) return CATEGORY_DETAILS_MAP[upper].slug;
  return upper.toLowerCase().replaceAll("_", "-");
}

export function slugToCategoryCode(slug) {
  const clean = String(slug || "").trim().toLowerCase();
  for (const [code, meta] of Object.entries(CATEGORY_DETAILS_MAP)) {
    if (meta.slug === clean || code.toLowerCase() === clean) return code;
  }
  return clean.toUpperCase().replaceAll("-", "_");
}
