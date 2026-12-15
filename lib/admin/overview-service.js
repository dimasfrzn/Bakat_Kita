import "server-only";

import { query } from "@/lib/db/query";
import { listAdminAuditLogs } from "@/lib/admin/audit-service";

const VALID_PERIODS = new Set(["7d", "30d", "12m"]);

export function normalizeOverviewPeriod(raw) {
  return VALID_PERIODS.has(raw) ? raw : "30d";
}

function buildDateBuckets(period) {
  const now = new Date();
  const buckets = [];
  if (period === "12m") {
    for (let i = 11; i >= 0; i -= 1) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("id-ID", { month: "short", year: "2-digit", timeZone: "UTC" });
      buckets.push({ key, label });
    }
    return buckets;
  }

  const days = period === "7d" ? 7 : 30;
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
    buckets.push({ key, label });
  }
  return buckets;
}

export async function getAdminOverview({ period = "30d" } = {}) {
  const safePeriod = normalizeOverviewPeriod(period);
  const buckets = buildDateBuckets(safePeriod);
  const dateFormat = safePeriod === "12m" ? "%Y-%m" : "%Y-%m-%d";
  const intervalSql =
    safePeriod === "12m"
      ? "DATE_SUB(DATE_FORMAT(UTC_TIMESTAMP(), '%Y-%m-01'), INTERVAL 11 MONTH)"
      : safePeriod === "7d"
        ? "DATE_SUB(UTC_DATE(), INTERVAL 6 DAY)"
        : "DATE_SUB(UTC_DATE(), INTERVAL 29 DAY)";

  const [
    userCountsRows,
    programCountRows,
    programTxRows,
    subTxRows,
    activeSubRows,
    certRows,
    userGrowthRows,
    programRevRows,
    subRevRows,
    topProgramRows,
    recentTxRows,
    recentActivityRows,
    auditResult,
  ] = await Promise.all([
    query(
      `SELECT role, COUNT(*) AS total
       FROM users
       WHERE deleted_at IS NULL
       GROUP BY role`,
      []
    ),
    query(`SELECT COUNT(*) AS total FROM programs WHERE is_active = 1`, []),
    query(
      `SELECT COUNT(*) AS total_orders,
              COALESCE(SUM(total_idr), 0) AS total_revenue
       FROM program_orders
       WHERE status = 'PAID'`,
      []
    ),
    query(
      `SELECT COUNT(*) AS total_orders,
              COALESCE(SUM(total_idr), 0) AS total_revenue
       FROM subscription_orders
       WHERE status = 'PAID'`,
      []
    ),
    query(
      `SELECT COUNT(*) AS total
       FROM user_subscriptions
       WHERE status = 'ACTIVE' AND expires_at > UTC_TIMESTAMP()`,
      []
    ),
    query(`SELECT COUNT(*) AS total FROM certificates WHERE status = 'ISSUED'`, []),
    query(
      `SELECT DATE_FORMAT(created_at, '${dateFormat}') AS bucket, COUNT(*) AS total
       FROM users
       WHERE deleted_at IS NULL AND created_at >= ${intervalSql}
       GROUP BY bucket
       ORDER BY bucket ASC`,
      []
    ),
    query(
      `SELECT DATE_FORMAT(COALESCE(paid_at, created_at), '${dateFormat}') AS bucket,
              COALESCE(SUM(total_idr), 0) AS revenue
       FROM program_orders
       WHERE status = 'PAID' AND COALESCE(paid_at, created_at) >= ${intervalSql}
       GROUP BY bucket`,
      []
    ),
    query(
      `SELECT DATE_FORMAT(COALESCE(paid_at, created_at), '${dateFormat}') AS bucket,
              COALESCE(SUM(total_idr), 0) AS revenue
       FROM subscription_orders
       WHERE status = 'PAID' AND COALESCE(paid_at, created_at) >= ${intervalSql}
       GROUP BY bucket`,
      []
    ),
    query(
      `SELECT p.id, p.title, p.slug,
              COUNT(DISTINCT e.id) AS enrollment_count
       FROM programs p
       LEFT JOIN enrollments e ON e.program_id = p.id AND e.status IN ('ACTIVE', 'COMPLETED')
       WHERE p.is_active = 1
       GROUP BY p.id, p.title, p.slug
       ORDER BY enrollment_count DESC, p.id ASC
       LIMIT 5`,
      []
    ),
    query(
      `SELECT * FROM (
         SELECT po.order_code, 'PROGRAM' AS tx_type, p.title AS item_title,
                po.total_idr, po.status, po.payment_method, po.created_at,
                COALESCE(pr.full_name, u.email) AS buyer_name
         FROM program_orders po
         JOIN programs p ON p.id = po.program_id
         JOIN users u ON u.id = po.user_id
         LEFT JOIN profiles pr ON pr.user_id = u.id
         UNION ALL
         SELECT so.order_code, 'SUBSCRIPTION' AS tx_type, sp.name AS item_title,
                so.total_idr, so.status, so.payment_method, so.created_at,
                COALESCE(pr.full_name, u.email) AS buyer_name
         FROM subscription_orders so
         JOIN subscription_plans sp ON sp.id = so.plan_id
         JOIN users u ON u.id = so.user_id
         LEFT JOIN profiles pr ON pr.user_id = u.id
       ) tx
       ORDER BY tx.created_at DESC
       LIMIT 6`,
      []
    ),
    query(
      `SELECT ua.id, ua.activity_type, ua.title, ua.detail, ua.created_at,
              COALESCE(pr.full_name, u.email) AS user_name, u.role AS user_role
       FROM user_activities ua
       JOIN users u ON u.id = ua.user_id
       LEFT JOIN profiles pr ON pr.user_id = u.id
       ORDER BY ua.created_at DESC, ua.id DESC
       LIMIT 6`,
      []
    ),
    listAdminAuditLogs({ page: 1, limit: 6 }),
  ]);

  const roleMap = { USER: 0, MENTOR: 0, ADMIN: 0 };
  for (const row of userCountsRows) {
    if (row.role in roleMap) roleMap[row.role] = Number(row.total ?? 0);
  }
  const totalUsers = roleMap.USER + roleMap.MENTOR + roleMap.ADMIN;

  const programOrdersPaid = Number(programTxRows[0]?.total_orders ?? 0);
  const programRevenueIdr = Number(programTxRows[0]?.total_revenue ?? 0);
  const subscriptionOrdersPaid = Number(subTxRows[0]?.total_orders ?? 0);
  const subscriptionRevenueIdr = Number(subTxRows[0]?.total_revenue ?? 0);

  const userGrowthMap = new Map(userGrowthRows.map((r) => [r.bucket, Number(r.total ?? 0)]));
  const programRevMap = new Map(programRevRows.map((r) => [r.bucket, Number(r.revenue ?? 0)]));
  const subRevMap = new Map(subRevRows.map((r) => [r.bucket, Number(r.revenue ?? 0)]));

  const userGrowthSeries = buckets.map((b) => ({
    key: b.key,
    label: b.label,
    count: userGrowthMap.get(b.key) || 0,
  }));

  const revenueSeries = buckets.map((b) => {
    const programIdr = programRevMap.get(b.key) || 0;
    const subscriptionIdr = subRevMap.get(b.key) || 0;
    return {
      key: b.key,
      label: b.label,
      programIdr,
      subscriptionIdr,
      totalIdr: programIdr + subscriptionIdr,
    };
  });

  return {
    period: safePeriod,
    kpis: {
      totalUsers,
      roleCounts: roleMap,
      activePrograms: Number(programCountRows[0]?.total ?? 0),
      programOrdersPaid,
      subscriptionOrdersPaid,
      totalRevenueIdr: programRevenueIdr + subscriptionRevenueIdr,
      programRevenueIdr,
      subscriptionRevenueIdr,
      activeSubscriptions: Number(activeSubRows[0]?.total ?? 0),
      issuedCertificates: Number(certRows[0]?.total ?? 0),
    },
    charts: {
      userGrowthSeries,
      revenueSeries,
      roleDistribution: [
        { role: "USER", label: "Peserta", count: roleMap.USER },
        { role: "MENTOR", label: "Mentor", count: roleMap.MENTOR },
        { role: "ADMIN", label: "Admin", count: roleMap.ADMIN },
      ],
    },
    topPrograms: topProgramRows.map((row) => ({
      id: Number(row.id),
      title: row.title,
      slug: row.slug,
      enrollments: Number(row.enrollment_count ?? 0),
    })),
    recentTransactions: recentTxRows.map((row) => ({
      orderCode: row.order_code,
      type: row.tx_type,
      itemTitle: row.item_title,
      buyerName: row.buyer_name,
      totalIdr: Number(row.total_idr ?? 0),
      status: row.status,
      paymentMethod: row.payment_method,
      createdAt:
        row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    })),
    recentUserActivities: recentActivityRows.map((row) => ({
      id: Number(row.id),
      activityType: row.activity_type,
      title: row.title,
      detail: row.detail,
      userName: row.user_name,
      userRole: row.user_role,
      createdAt:
        row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    })),
    recentAdminLogs: auditResult.items,
  };
}
