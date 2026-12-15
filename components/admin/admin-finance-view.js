"use client";

import { useState } from "react";
import {
  Crown,
  FileSearch,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Tag,
} from "lucide-react";
import AdminFinanceKpiStrip from "@/components/admin/finance/admin-finance-kpi-strip";
import AdminProgramOrdersTab from "@/components/admin/finance/admin-program-orders-tab";
import AdminSubscriptionsTab from "@/components/admin/finance/admin-subscriptions-tab";
import AdminCvReviewTab from "@/components/admin/finance/admin-cv-review-tab";
import AdminCouponsTab from "@/components/admin/finance/admin-coupons-tab";
import AdminReconciliationTab from "@/components/admin/finance/admin-reconciliation-tab";
import SubscriptionPlanEditModal from "@/components/admin/finance/subscription-plan-edit-modal";
import CvPlanEditModal from "@/components/admin/finance/cv-plan-edit-modal";
import CouponFormModal from "@/components/admin/finance/coupon-form-modal";

const TABS = [
  { id: "programOrders", label: "Transaksi Program", icon: ShoppingBag },
  { id: "subscriptions", label: "Langganan Program", icon: Crown },
  { id: "reviewCv", label: "Langganan Review CV AI", icon: FileSearch },
  { id: "coupons", label: "Kupon / Voucher", icon: Tag },
  { id: "reconciliation", label: "Rekonsiliasi Pembayaran", icon: RefreshCw },
];

export default function AdminFinanceView({ initialData }) {
  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState("programOrders");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Edit Plan modal
  const [planModal, setPlanModal] = useState(null);
  const [savingPlan, setSavingPlan] = useState(false);

  // Edit Review CV Plan modal
  const [cvPlanModal, setCvPlanModal] = useState(null);
  const [savingCvPlan, setSavingCvPlan] = useState(false);

  // Coupon modal
  const [couponModal, setCouponModal] = useState(null);
  const [savingCoupon, setSavingCoupon] = useState(false);

  // Reconciling order code
  const [reconcilingCode, setReconcilingCode] = useState("");

  async function refreshFinance(nextSearch = search, nextStatus = statusFilter) {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (nextSearch.trim()) sp.set("search", nextSearch.trim());
      if (nextStatus) sp.set("status", nextStatus);
      const res = await fetch(`/api/admin/finance?${sp.toString()}`, { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) {
        setData(json.data);
      } else {
        setFeedback({ type: "error", text: json?.message || "Gagal memuat data keuangan." });
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat memuat data keuangan." });
    } finally {
      setLoading(false);
    }
  }

  async function handleSavePlan(e) {
    e.preventDefault();
    if (!planModal || savingPlan) return;
    setSavingPlan(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch("/api/admin/finance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: "subscriptionPlan",
          id: planModal.id,
          payload: {
            name: planModal.name,
            durationMonths: Number(planModal.durationMonths),
            normalPriceIdr: Number(planModal.normalPriceIdr),
            promoPriceIdr: Number(planModal.promoPriceIdr),
            badgeText: planModal.badgeText,
            isFeatured: planModal.isFeatured,
            isActive: planModal.isActive,
          },
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", text: json?.message || "Gagal memperbarui paket." });
      } else {
        setFeedback({ type: "success", text: "Paket langganan berhasil diperbarui." });
        setPlanModal(null);
        await refreshFinance();
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat menyimpan paket." });
    } finally {
      setSavingPlan(false);
    }
  }

  async function handleSaveCvPlan(e) {
    e.preventDefault();
    if (!cvPlanModal || savingCvPlan) return;
    setSavingCvPlan(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch("/api/admin/finance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: "cvReviewPlan",
          id: cvPlanModal.id,
          payload: {
            name: cvPlanModal.name,
            durationDays: Number(cvPlanModal.durationDays),
            quotaLimit: cvPlanModal.quotaLimit === "" ? null : Number(cvPlanModal.quotaLimit),
            priceIdr: Number(cvPlanModal.priceIdr),
            badgeText: cvPlanModal.badgeText,
            isFeatured: cvPlanModal.isFeatured,
            isActive: cvPlanModal.isActive,
          },
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", text: json?.message || "Paket Review CV AI gagal diperbarui." });
      } else {
        setFeedback({ type: "success", text: "Paket Review CV AI berhasil diperbarui." });
        setCvPlanModal(null);
        await refreshFinance();
      }
    } finally {
      setSavingCvPlan(false);
    }
  }

  async function handleSaveCoupon(e) {
    e.preventDefault();
    if (!couponModal || savingCoupon) return;
    setSavingCoupon(true);
    setFeedback({ type: "", text: "" });
    try {
      const isEdit = Boolean(couponModal.id);
      const res = await fetch("/api/admin/finance", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: "coupon",
          id: couponModal.id,
          payload: {
            code: couponModal.code,
            discountType: couponModal.discountType,
            discountValue: Number(couponModal.discountValue),
            maxUses: couponModal.maxUses === "" ? null : Number(couponModal.maxUses),
            expiresAt: couponModal.expiresAt || null,
            isActive: couponModal.isActive,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal menyimpan kupon." });
      } else {
        setFeedback({ type: "success", text: isEdit ? "Kupon diperbarui." : "Kupon baru dibuat." });
        setCouponModal(null);
        await refreshFinance();
      }
    } finally {
      setSavingCoupon(false);
    }
  }

  async function toggleCoupon(coupon) {
    const res = await fetch("/api/admin/finance", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        target: "coupon",
        id: coupon.id,
        payload: { isActive: !coupon.isActive },
      }),
    });
    if (res.ok) await refreshFinance();
  }

  async function handleReconcile(anomaly) {
    setReconcilingCode(anomaly.orderCode);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch("/api/admin/finance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: "reconcile",
          type: anomaly.type,
          orderCode: anomaly.orderCode,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal menyinkronkan transaksi." });
      } else {
        setFeedback({ type: "success", text: `Akses order ${anomaly.orderCode} berhasil disinkronkan.` });
        await refreshFinance();
      }
    } finally {
      setReconcilingCode("");
    }
  }

  const s = data?.summary || {};
  const anomalies = data?.reconciliation || [];

  return (
    <div className="space-y-4">
      {/* KPI Strip */}
      <AdminFinanceKpiStrip summary={s} />

      {/* Tabs + Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.04)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  tab === id
                    ? "bg-[#105fbe] text-white shadow-xs"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:text-[#105fbe]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
                {id === "reconciliation" && anomalies.length > 0 && (
                  <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                    {anomalies.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {tab === "coupons" && (
            <button
              type="button"
              onClick={() =>
                setCouponModal({
                  code: "",
                  discountType: "PERCENT",
                  discountValue: "20",
                  maxUses: "100",
                  expiresAt: "",
                  isActive: true,
                })
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#105fbe] px-3.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Buat Kupon
            </button>
          )}
        </div>

        {(tab === "programOrders" || tab === "subscriptions") && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              refreshFinance();
            }}
            className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[1fr_180px_110px]"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kode order, nama peserta, email, atau item..."
                className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-xs text-public-navy"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                refreshFinance(search, e.target.value);
              }}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-public-navy"
            >
              <option value="">Semua Status</option>
              <option value="PAID">PAID</option>
              <option value="PENDING">PENDING</option>
              <option value="EXPIRED">EXPIRED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
            <button
              type="submit"
              disabled={loading}
              className="h-10 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white"
            >
              {loading ? "..." : "Filter"}
            </button>
          </form>
        )}
      </div>

      {feedback.text && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* TAB 1: TRANSAKSI PROGRAM */}
      {tab === "programOrders" && (
        <AdminProgramOrdersTab orders={data?.programOrders || []} />
      )}

      {/* TAB 2: LANGGANAN PROGRAM */}
      {tab === "subscriptions" && (
        <AdminSubscriptionsTab
          plans={data?.subscriptionPlans || []}
          orders={data?.subscriptionOrders || []}
          onEditPlan={setPlanModal}
        />
      )}

      {/* TAB 3: LANGGANAN REVIEW CV AI (TERPISAH) */}
      {tab === "reviewCv" && (
        <AdminCvReviewTab
          plans={data?.cvReviewPlans || []}
          orders={data?.cvReviewOrders || []}
          separationLabel="Terpisah dari Langganan Program Belajar"
          onEditCvPlan={setCvPlanModal}
        />
      )}

      {/* TAB 4: KUPON */}
      {tab === "coupons" && (
        <AdminCouponsTab coupons={data?.coupons || []} onToggleCoupon={toggleCoupon} />
      )}

      {/* TAB 5: REKONSILIASI */}
      {tab === "reconciliation" && (
        <AdminReconciliationTab
          anomalies={anomalies}
          reconcilingCode={reconcilingCode}
          onReconcile={handleReconcile}
        />
      )}

      {/* Edit Plan Modal */}
      <SubscriptionPlanEditModal
        plan={planModal}
        saving={savingPlan}
        onChange={setPlanModal}
        onSubmit={handleSavePlan}
        onClose={() => setPlanModal(null)}
      />

      {/* Edit Review CV Plan Modal */}
      <CvPlanEditModal
        plan={cvPlanModal}
        saving={savingCvPlan}
        onChange={setCvPlanModal}
        onSubmit={handleSaveCvPlan}
        onClose={() => setCvPlanModal(null)}
      />

      {/* Coupon Modal */}
      <CouponFormModal
        coupon={couponModal}
        saving={savingCoupon}
        onChange={setCouponModal}
        onSubmit={handleSaveCoupon}
        onClose={() => setCouponModal(null)}
      />
    </div>
  );
}
