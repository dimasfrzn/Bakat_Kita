"use client";

import { useState } from "react";
import { Download, Eye, Search, ShieldAlert, X } from "lucide-react";

function formatDateTime(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function AdminAuditLogsView({ initialData }) {
  const [items, setItems] = useState(initialData?.items || []);
  const [pagination, setPagination] = useState(
    initialData?.pagination || { page: 1, limit: 20, totalItems: 0, totalPages: 1 }
  );
  const admins = initialData?.admins || [];

  const [adminId, setAdminId] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedLog, setSelectedLog] = useState(null);

  function buildParams(page = 1, extra = {}) {
    const sp = new URLSearchParams();
    if (adminId) sp.set("adminId", adminId);
    if (moduleFilter) sp.set("module", moduleFilter);
    if (statusFilter) sp.set("status", statusFilter);
    if (search.trim()) sp.set("search", search.trim());
    if (fromDate) sp.set("fromDate", fromDate);
    if (toDate) sp.set("toDate", toDate);
    sp.set("page", String(page));
    for (const [k, v] of Object.entries(extra)) {
      if (v) sp.set(k, String(v));
    }
    return sp.toString();
  }

  async function fetchLogs(page = 1) {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/admin/audit-logs?${buildParams(page)}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.message || "Gagal memuat log aktivitas admin.");
      } else {
        setItems(json.data.items || []);
        setPagination(json.data.pagination || { page: 1, limit: 20, totalItems: 0, totalPages: 1 });
      }
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan saat memuat log.");
    } finally {
      setLoading(false);
    }
  }

  function handleFilterSubmit(event) {
    event.preventDefault();
    fetchLogs(1);
  }

  const exportCsvHref = `/api/admin/audit-logs?${buildParams(1, { format: "csv" })}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.04)] sm:flex-row sm:items-center sm:p-6">
        <div>
          <h2 className="text-lg font-extrabold text-public-navy">Admin Activity Log</h2>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Catatan aktivitas administrator bersifat append-only dan tidak dapat diubah atau dihapus.
          </p>
        </div>
        <a
          href={exportCsvHref}
          download="bakatkita-admin-audit-logs.csv"
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 text-xs font-bold text-[#105fbe] transition hover:bg-sky-100"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Ekspor CSV
        </a>
      </div>

      {/* Filters */}
      <form
        onSubmit={handleFilterSubmit}
        className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.04)] sm:grid-cols-2 lg:grid-cols-6"
      >
        <div className="lg:col-span-2">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Cari Aksi / Target / Admin
          </label>
          <div className="relative mt-1.5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Contoh: ADMIN_LOGIN, USER..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs text-public-navy focus:border-[#105fbe] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">Admin</label>
          <select
            value={adminId}
            onChange={(e) => setAdminId(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-public-navy focus:border-[#105fbe] focus:outline-none"
          >
            <option value="">Semua Admin</option>
            {admins.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">Modul</label>
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-public-navy focus:border-[#105fbe] focus:outline-none"
          >
            <option value="">Semua Modul</option>
            <option value="AUTH">AUTH</option>
            <option value="USERS">USERS</option>
            <option value="PROGRAMS">PROGRAMS</option>
            <option value="TRANSACTIONS">TRANSACTIONS</option>
            <option value="SYSTEM">SYSTEM</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-public-navy focus:border-[#105fbe] focus:outline-none"
          >
            <option value="">Semua Status</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="FAILED">FAILED</option>
          </select>
        </div>

        <div className="flex items-end gap-2">
          <button
            type="submit"
            disabled={loading}
            className="h-10 w-full rounded-xl bg-[#105fbe] px-4 text-xs font-bold text-white transition hover:bg-[#0b4f9c] disabled:opacity-60"
          >
            {loading ? "Memuat..." : "Terapkan"}
          </button>
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">Dari Tanggal</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-public-navy focus:border-[#105fbe] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">Sampai Tanggal</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-public-navy focus:border-[#105fbe] focus:outline-none"
          />
        </div>
      </form>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_8px_24px_rgba(16,43,85,.04)]">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-max border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3.5">Waktu</th>
                <th className="px-4 py-3.5">Admin</th>
                <th className="px-4 py-3.5">Modul</th>
                <th className="px-4 py-3.5">Aksi</th>
                <th className="px-4 py-3.5">Objek / Target</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-500">
                    Tidak ada aktivitas admin yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                items.map((log) => (
                  <tr key={log.id} className="hover:bg-sky-50/40">
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">{formatDateTime(log.createdAt)}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-public-navy">{log.actorName}</p>
                      <p className="text-[11px] text-slate-400">{log.actorEmail}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-[#105fbe]">
                        {log.module}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-public-navy">{log.action}</td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {log.targetType}
                      {log.targetId !== null ? ` #${log.targetId}` : ""}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          log.status === "FAILED"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedLog(log)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:border-[#105fbe] hover:text-[#105fbe]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Lihat
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
          <span>
            Halaman {pagination.page} dari {pagination.totalPages} ({pagination.totalItems} log)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={loading || pagination.page <= 1}
              onClick={() => fetchLogs(pagination.page - 1)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-bold disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={loading || pagination.page >= pagination.totalPages}
              onClick={() => fetchLogs(pagination.page + 1)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-bold disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#105fbe]">
                  Detail Audit Log #{selectedLog.id}
                </p>
                <h3 className="mt-1 text-base font-extrabold text-public-navy">
                  [{selectedLog.module}] {selectedLog.action}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                aria-label="Tutup modal detail"
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-3">
                <p className="font-bold text-slate-500">Pelaku</p>
                <p className="mt-1 font-bold text-public-navy">{selectedLog.actorName}</p>
                <p className="text-slate-500">{selectedLog.actorEmail}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3">
                <p className="font-bold text-slate-500">Waktu &amp; Status</p>
                <p className="mt-1 font-bold text-public-navy">{formatDateTime(selectedLog.createdAt)}</p>
                <p className="text-slate-500">Status: {selectedLog.status}</p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold text-slate-500">Nilai Sebelum (Before)</p>
                <pre className="mt-1.5 max-h-48 overflow-auto rounded-2xl bg-slate-900 p-3 text-[11px] text-slate-100">
                  {JSON.stringify(selectedLog.before, null, 2)}
                </pre>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500">Nilai Sesudah (After)</p>
                <pre className="mt-1.5 max-h-48 overflow-auto rounded-2xl bg-slate-900 p-3 text-[11px] text-slate-100">
                  {JSON.stringify(selectedLog.after, null, 2)}
                </pre>
              </div>
            </div>

            {selectedLog.metadata && (
              <div className="mt-4">
                <p className="text-xs font-bold text-slate-500">Metadata</p>
                <pre className="mt-1.5 max-h-36 overflow-auto rounded-2xl bg-slate-100 p-3 text-[11px] text-slate-700">
                  {JSON.stringify(selectedLog.metadata, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
