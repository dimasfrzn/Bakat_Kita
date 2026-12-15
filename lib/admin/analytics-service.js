import "server-only";

import { query } from "@/lib/db/query";

const VALID_PERIODS = new Set(["7d", "30d", "12m"]);

export function normalizeAnalyticsPeriod(raw) {
  return VALID_PERIODS.has(raw) ? raw : "30d";
}

export async function getAdminAnalyticsWorkspace({ period = "30d" } = {}) {
  const safePeriod = normalizeAnalyticsPeriod(period);
  const intervalSql =
    safePeriod === "12m"
      ? "DATE_SUB(UTC_TIMESTAMP(), INTERVAL 12 MONTH)"
      : safePeriod === "7d"
        ? "DATE_SUB(UTC_TIMESTAMP(), INTERVAL 7 DAY)"
        : "DATE_SUB(UTC_TIMESTAMP(), INTERVAL 30 DAY)";

  const [revRows, userRows, programPerfRows, statusRows] = await Promise.all([
    query(
      `SELECT
         (SELECT COALESCE(SUM(total_idr), 0) FROM program_orders WHERE status = 'PAID' AND COALESCE(paid_at, created_at) >= ${intervalSql}) AS program_rev_period,
         (SELECT COALESCE(SUM(total_idr), 0) FROM subscription_orders WHERE status = 'PAID' AND COALESCE(paid_at, created_at) >= ${intervalSql}) AS sub_rev_period,
         (SELECT COALESCE(SUM(total_idr), 0) FROM cv_review_orders WHERE status = 'PAID' AND COALESCE(paid_at, created_at) >= ${intervalSql}) AS cv_rev_period,
         (SELECT COUNT(*) FROM program_orders WHERE status = 'PAID' AND COALESCE(paid_at, created_at) >= ${intervalSql}) AS program_orders_period,
         (SELECT COUNT(*) FROM subscription_orders WHERE status = 'PAID' AND COALESCE(paid_at, created_at) >= ${intervalSql}) AS sub_orders_period,
         (SELECT COUNT(*) FROM cv_review_orders WHERE status = 'PAID' AND COALESCE(paid_at, created_at) >= ${intervalSql}) AS cv_orders_period,
         (SELECT COALESCE(SUM(total_idr), 0) FROM program_orders WHERE status = 'PAID') AS program_rev_all,
         (SELECT COALESCE(SUM(total_idr), 0) FROM subscription_orders WHERE status = 'PAID') AS sub_rev_all,
         (SELECT COALESCE(SUM(total_idr), 0) FROM cv_review_orders WHERE status = 'PAID') AS cv_rev_all`,
      []
    ),
    query(
      `SELECT
         (SELECT COUNT(*) FROM users WHERE deleted_at IS NULL) AS total_users,
         (SELECT COUNT(*) FROM users WHERE deleted_at IS NULL AND created_at >= ${intervalSql}) AS new_users_period,
         (SELECT COUNT(*) FROM users WHERE deleted_at IS NULL AND role = 'USER') AS total_learners,
         (SELECT COUNT(*) FROM users WHERE deleted_at IS NULL AND role = 'MENTOR') AS total_mentors,
         (SELECT COUNT(*) FROM users WHERE deleted_at IS NULL AND role = 'ADMIN') AS total_admins`,
      []
    ),
    query(
      `SELECT p.id, p.title, p.price_idr, cp.name AS career_path_name,
              COUNT(DISTINCT CASE WHEN e.status IN ('ACTIVE','COMPLETED') THEN e.id END) AS total_enrollments,
              COUNT(DISTINCT CASE WHEN e.status = 'COMPLETED' THEN e.id END) AS completed_enrollments,
              COUNT(DISTINCT CASE WHEN cert.status = 'ISSUED' THEN cert.id END) AS issued_certificates,
              COALESCE(AVG(r.rating), 0) AS avg_rating,
              COUNT(DISTINCT r.id) AS review_count
       FROM programs p
       LEFT JOIN career_paths cp ON cp.id = p.career_path_id
       LEFT JOIN enrollments e ON e.program_id = p.id
       LEFT JOIN certificates cert ON cert.program_id = p.id AND cert.status = 'ISSUED'
       LEFT JOIN program_reviews r ON r.program_id = p.id
       WHERE p.is_active = 1
       GROUP BY p.id, p.title, p.price_idr, cp.name
       ORDER BY total_enrollments DESC, p.id ASC`,
      []
    ),
    query(
      `SELECT status, COUNT(*) AS total
       FROM users
       WHERE deleted_at IS NULL
       GROUP BY status`,
      []
    ),
  ]);

  const rev = revRows[0] || {};
  const usr = userRows[0] || {};
  const statusMap = { ACTIVE: 0, UNVERIFIED: 0, SUSPENDED: 0 };
  for (const row of statusRows) {
    if (row.status in statusMap) statusMap[row.status] = Number(row.total ?? 0);
  }

  const programPeriodIdr = Number(rev.program_rev_period ?? 0);
  const subscriptionPeriodIdr = Number(rev.sub_rev_period ?? 0);
  const reviewCvPeriodIdr = Number(rev.cv_rev_period ?? 0);
  const programOrdersPeriod = Number(rev.program_orders_period ?? 0);
  const subscriptionOrdersPeriod = Number(rev.sub_orders_period ?? 0);
  const reviewCvOrdersPeriod = Number(rev.cv_orders_period ?? 0);

  return {
    period: safePeriod,
    revenue: {
      programPeriodIdr,
      subscriptionPeriodIdr,
      reviewCvPeriodIdr,
      totalPeriodIdr: programPeriodIdr + subscriptionPeriodIdr + reviewCvPeriodIdr,
      programOrdersPeriod,
      subscriptionOrdersPeriod,
      reviewCvOrdersPeriod,
      programAllTimeIdr: Number(rev.program_rev_all ?? 0),
      subscriptionAllTimeIdr: Number(rev.sub_rev_all ?? 0),
      reviewCvAllTimeIdr: Number(rev.cv_rev_all ?? 0),
    },
    users: {
      total: Number(usr.total_users ?? 0),
      newInPeriod: Number(usr.new_users_period ?? 0),
      learners: Number(usr.total_learners ?? 0),
      mentors: Number(usr.total_mentors ?? 0),
      admins: Number(usr.total_admins ?? 0),
      byStatus: statusMap,
    },
    programs: programPerfRows.map((p) => {
      const totalEnroll = Number(p.total_enrollments ?? 0);
      const completed = Number(p.completed_enrollments ?? 0);
      const completionRate = totalEnroll > 0 ? Math.round((completed / totalEnroll) * 100) : 0;
      return {
        id: Number(p.id),
        title: p.title,
        careerPathName: p.career_path_name || "Umum",
        priceIdr: Number(p.price_idr ?? 0),
        enrollments: totalEnroll,
        completed,
        completionRate,
        issuedCertificates: Number(p.issued_certificates ?? 0),
        avgRating: Number(Number(p.avg_rating ?? 0).toFixed(2)),
        reviewCount: Number(p.review_count ?? 0),
      };
    }),
  };
}

function escapeCsvCell(val) {
  const s = String(val ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function formatAnalyticsCsv(data, reportType = "programs") {
  if (reportType === "revenue") {
    const rows = [
      ["Kategori", "Periode", "Jumlah Order PAID", "Pendapatan (IDR)"],
      ["Program Satuan", data.period, data.revenue.programOrdersPeriod, data.revenue.programPeriodIdr],
      ["Subscription Program Belajar", data.period, data.revenue.subscriptionOrdersPeriod, data.revenue.subscriptionPeriodIdr],
      ["Subscription Review CV AI", data.period, data.revenue.reviewCvOrdersPeriod ?? 0, data.revenue.reviewCvPeriodIdr ?? 0],
      [
        "Total Periode",
        data.period,
        data.revenue.programOrdersPeriod + data.revenue.subscriptionOrdersPeriod + (data.revenue.reviewCvOrdersPeriod ?? 0),
        data.revenue.totalPeriodIdr,
      ],
    ];
    return rows.map((r) => r.map(escapeCsvCell).join(",")).join("\r\n");
  }

  const header = [
    "ID",
    "Program",
    "Career Path",
    "Harga (IDR)",
    "Total Peserta",
    "Selesai",
    "Tingkat Penyelesaian (%)",
    "Sertifikat Terbit",
    "Rata-rata Rating",
    "Jumlah Ulasan",
  ];
  const lines = [header.join(",")];
  for (const p of data.programs || []) {
    lines.push(
      [
        p.id,
        p.title,
        p.careerPathName,
        p.priceIdr,
        p.enrollments,
        p.completed,
        p.completionRate,
        p.issuedCertificates,
        p.avgRating,
        p.reviewCount,
      ]
        .map(escapeCsvCell)
        .join(",")
    );
  }
  return lines.join("\r\n");
}
