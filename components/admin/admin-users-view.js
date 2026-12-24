"use client";

import { useState } from "react";
import {
  Award,
  BookOpenCheck,
  Crown,
  Eye,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";

const ROLE_TABS = [
  { key: "ALL", label: "Semua Pengguna", icon: Users },
  { key: "USER", label: "Peserta", icon: BookOpenCheck },
  { key: "MENTOR", label: "Mentor", icon: UserCheck },
  { key: "ADMIN", label: "Admin", icon: ShieldCheck },
];

function formatDate(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

function formatIdr(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

function RoleBadge({ role }) {
  const tone =
    role === "ADMIN"
      ? "bg-indigo-100 text-indigo-700"
      : role === "MENTOR"
        ? "bg-cyan-100 text-[#0e8f89]"
        : "bg-sky-100 text-[#105fbe]";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${tone}`}>
      {role}
    </span>
  );
}

function StatusBadge({ status }) {
  const tone =
    status === "ACTIVE"
      ? "bg-emerald-50 text-emerald-700"
      : status === "UNVERIFIED"
        ? "bg-amber-50 text-amber-700"
        : "bg-rose-50 text-rose-700";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${tone}`}>
      {status}
    </span>
  );
}

function getInitials(name) {
  const parts = String(name || "U").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AdminUsersView({ initialData, currentAdminId }) {
  const [items, setItems] = useState(initialData?.items || []);
  const [pagination, setPagination] = useState(
    initialData?.pagination || { page: 1, limit: 15, totalItems: 0, totalPages: 1 }
  );
  const [roleSummary, setRoleSummary] = useState(
    initialData?.roleSummary || { ALL: 0, USER: 0, MENTOR: 0, ADMIN: 0 }
  );

  const [roleTab, setRoleTab] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "ADMIN",
    expertise: "",
  });
  const [creating, setCreating] = useState(false);

  // Detail & Manage modal
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailUser, setDetailUser] = useState(null);
  const [editForm, setEditForm] = useState({ fullName: "", role: "USER", status: "ACTIVE" });
  const [savingEdit, setSavingEdit] = useState(false);

  async function fetchUsers({ role = roleTab, status = statusFilter, q = search, page = 1 } = {}) {
    setLoading(true);
    setFeedback({ type: "", text: "" });
    try {
      const sp = new URLSearchParams();
      sp.set("role", role);
      if (status) sp.set("status", status);
      if (q.trim()) sp.set("search", q.trim());
      sp.set("page", String(page));
      const res = await fetch(`/api/admin/users?${sp.toString()}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal memuat daftar pengguna." });
      } else {
        setItems(json.data.items || []);
        setPagination(json.data.pagination || { page: 1, limit: 15, totalItems: 0, totalPages: 1 });
        if (json.data.roleSummary) setRoleSummary(json.data.roleSummary);
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat memuat pengguna." });
    } finally {
      setLoading(false);
    }
  }

  function handleTabChange(nextRole) {
    setRoleTab(nextRole);
    fetchUsers({ role: nextRole, page: 1 });
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    fetchUsers({ page: 1 });
  }

  async function openDetail(userId) {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailUser(null);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { cache: "no-store" });
      const json = await res.json();
      if (res.ok && json.success) {
        setDetailUser(json.data);
        setEditForm({
          fullName: json.data.fullName || "",
          role: json.data.role,
          status: json.data.status,
        });
      } else {
        setFeedback({ type: "error", text: json.message || "Detail pengguna tidak dapat dimuat." });
        setDetailOpen(false);
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat memuat detail." });
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!detailUser || savingEdit) return;
    setSavingEdit(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch(`/api/admin/users/${detailUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal menyimpan perubahan." });
      } else {
        setFeedback({ type: "success", text: json.message || "Data pengguna diperbarui." });
        setDetailOpen(false);
        await fetchUsers({ page: pagination.page });
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat menyimpan." });
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleCreateSubmit(e) {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal membuat akun." });
      } else {
        setFeedback({ type: "success", text: json.message || "Akun baru berhasil dibuat." });
        setCreateOpen(false);
        setCreateForm({ fullName: "", email: "", password: "", role: "ADMIN", expertise: "" });
        await fetchUsers({ page: 1 });
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat membuat akun." });
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Header & Role Tabs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.04)] sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-extrabold text-public-navy sm:text-lg">
              Manajemen Pengguna BakatKita
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Kelola akun Peserta, Mentor, dan Administrator beserta akses serta status akun.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-4 text-xs font-bold text-white shadow-[0_6px_16px_rgba(16,95,190,.2)] transition hover:bg-[#0b4f9c]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Akun
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {ROLE_TABS.map(({ key, label, icon: Icon }) => {
            const active = roleTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleTabChange(key)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-[#105fbe] text-white shadow-xs"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-200 hover:bg-sky-50 hover:text-[#105fbe]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    active ? "bg-white/20 text-white" : "bg-white text-slate-600"
                  }`}
                >
                  {roleSummary[key] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Status Filter */}
      <form
        onSubmit={handleSearchSubmit}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.04)] sm:grid-cols-[1fr_200px_130px]"
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama lengkap atau email..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs text-public-navy focus:border-[#105fbe] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            const next = e.target.value;
            setStatusFilter(next);
            fetchUsers({ status: next, page: 1 });
          }}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-public-navy focus:border-[#105fbe] focus:outline-none"
        >
          <option value="">Semua Status</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="UNVERIFIED">UNVERIFIED</option>
          <option value="SUSPENDED">SUSPENDED</option>
        </select>
        <button
          type="submit"
          disabled={loading}
          className="h-10 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? "Memuat..." : "Cari"}
        </button>
      </form>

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

      {/* Users Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_20px_rgba(16,43,85,.04)]">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-max border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Pengguna</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Ringkasan Akses</th>
                <th className="px-4 py-3">Terdaftar</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                    Tidak ada pengguna yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                items.map((u) => (
                  <tr key={u.id} className="hover:bg-sky-50/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#55b9f5] to-[#105fbe] text-xs font-extrabold text-white">
                          {getInitials(u.fullName)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-bold text-public-navy">
                            {u.fullName}
                            {Number(currentAdminId) === u.id && (
                              <span className="ml-1.5 rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold text-[#105fbe]">
                                Anda
                              </span>
                            )}
                          </p>
                          <p className="truncate text-[11px] text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <RoleBadge role={u.role} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={u.status} />
                    </td>
                    <td className="px-4 py-3">
                      {u.role === "USER" ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                            {u.stats.enrollments} Program
                          </span>
                          <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                            {u.stats.certificates} Sertifikat
                          </span>
                          {u.stats.hasActiveSubscription && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-[#105fbe]">
                              <Crown className="h-3 w-3" aria-hidden="true" />
                              Langganan
                            </span>
                          )}
                        </div>
                      ) : u.role === "MENTOR" ? (
                        <span className="text-[11px] font-semibold text-slate-600">
                          {u.mentor?.expertise || "Belum ada keahlian"} ·{" "}
                          <strong>{u.mentor?.verificationStatus || "PENDING"}</strong>
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-500">Full Access Admin</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(u.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition hover:border-[#105fbe] hover:text-[#105fbe]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Detail &amp; Kelola
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
          <span>
            Halaman {pagination.page} dari {pagination.totalPages} ({pagination.totalItems} akun)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={loading || pagination.page <= 1}
              onClick={() => fetchUsers({ page: pagination.page - 1 })}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-bold disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={loading || pagination.page >= pagination.totalPages}
              onClick={() => fetchUsers({ page: pagination.page + 1 })}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-bold disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </div>

      {/* Create User Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-[#105fbe]" aria-hidden="true" />
                <h3 className="text-base font-extrabold text-public-navy">Tambah Akun Baru</h3>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-600">Role Akun</label>
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                >
                  <option value="ADMIN">ADMIN</option>
                  <option value="MENTOR">MENTOR</option>
                  <option value="USER">USER (Peserta)</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-600">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={createForm.fullName}
                  onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })}
                  placeholder="Nama lengkap pengguna"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600">Email</label>
                <input
                  type="email"
                  required
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  placeholder="nama@domain.com"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600">
                  Password (min. 12 karakter, huruf besar, kecil, angka)
                </label>
                <input
                  type="password"
                  required
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  placeholder="Minimal 12 karakter"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                />
              </div>
              {createForm.role === "MENTOR" && (
                <div>
                  <label className="font-bold text-slate-600">Bidang Keahlian Mentor</label>
                  <input
                    type="text"
                    value={createForm.expertise}
                    onChange={(e) => setCreateForm({ ...createForm, expertise: e.target.value })}
                    placeholder="Contoh: Frontend Web Development, UI/UX Design"
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                  />
                </div>
              )}
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="h-10 rounded-xl border border-slate-200 px-4 font-bold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="h-10 rounded-xl bg-[#105fbe] px-4 font-bold text-white hover:bg-[#0b4f9c] disabled:opacity-50"
                >
                  {creating ? "Menyimpan..." : "Simpan Akun"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail & Manage Modal */}
      {detailOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#105fbe]">
                  Detail &amp; Kontrol Pengguna
                </p>
                <h3 className="mt-0.5 text-lg font-extrabold text-public-navy">
                  {detailLoading ? "Memuat..." : detailUser?.fullName}
                </h3>
                {detailUser && <p className="text-xs text-slate-500">{detailUser.email}</p>}
              </div>
              <button
                type="button"
                onClick={() => setDetailOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {detailLoading ? (
              <div className="py-12 text-center text-sm text-slate-500">Memuat informasi pengguna...</div>
            ) : (
              detailUser && (
                <div className="mt-5 space-y-5 text-xs">
                  {/* Quick Role & Status Form */}
                  <form
                    onSubmit={handleSaveEdit}
                    className="grid gap-3 rounded-2xl border border-sky-100 bg-sky-50/50 p-4 sm:grid-cols-4"
                  >
                    <div>
                      <label className="font-bold text-slate-600">Nama Lengkap</label>
                      <input
                        type="text"
                        required
                        value={editForm.fullName}
                        onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-public-navy"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-600">Role</label>
                      <select
                        value={editForm.role}
                        onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-public-navy"
                      >
                        <option value="USER">USER</option>
                        <option value="MENTOR">MENTOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-600">Status Akun</label>
                      <select
                        value={editForm.status}
                        onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-public-navy"
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="UNVERIFIED">UNVERIFIED</option>
                        <option value="SUSPENDED">SUSPENDED</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button
                        type="submit"
                        disabled={savingEdit}
                        className="h-9 w-full rounded-lg bg-[#105fbe] px-3 font-bold text-white hover:bg-[#0b4f9c] disabled:opacity-50"
                      >
                        {savingEdit ? "Menyimpan..." : "Simpan Status"}
                      </button>
                    </div>
                  </form>

                  {/* Programs & Subscriptions */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 p-4">
                      <h4 className="font-extrabold text-public-navy">
                        Program Dimiliki ({detailUser.enrollments.length})
                      </h4>
                      <ul className="mt-2.5 space-y-2">
                        {detailUser.enrollments.length === 0 ? (
                          <li className="text-slate-400">Belum ada enrollment program.</li>
                        ) : (
                          detailUser.enrollments.map((en) => (
                            <li key={en.id} className="flex items-center justify-between gap-2">
                              <span className="truncate font-semibold text-slate-700">
                                {en.programTitle}
                              </span>
                              <StatusBadge status={en.status === "COMPLETED" ? "ACTIVE" : "UNVERIFIED"} />
                            </li>
                          ))
                        )}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-slate-200 p-4">
                      <h4 className="font-extrabold text-public-navy">
                        Sertifikat ({detailUser.certificates.length})
                      </h4>
                      <ul className="mt-2.5 space-y-2">
                        {detailUser.certificates.length === 0 ? (
                          <li className="text-slate-400">Belum ada sertifikat diterbitkan.</li>
                        ) : (
                          detailUser.certificates.map((cert) => (
                            <li key={cert.id} className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-1.5 truncate font-semibold text-slate-700">
                                <Award className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                                {cert.programTitle}
                              </span>
                              <span className="shrink-0 font-mono text-[10px] text-slate-500">
                                {cert.certificateCode}
                              </span>
                            </li>
                          ))
                        )}
                      </ul>
                    </div>
                  </div>

                  {/* Subscriptions & Recent Orders */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 p-4">
                      <h4 className="font-extrabold text-public-navy">
                        Subscription ({detailUser.subscriptions.length})
                      </h4>
                      <ul className="mt-2.5 space-y-2">
                        {detailUser.subscriptions.length === 0 ? (
                          <li className="text-slate-400">Belum ada riwayat subscription.</li>
                        ) : (
                          detailUser.subscriptions.map((sub) => (
                            <li key={sub.id} className="flex items-center justify-between gap-2">
                              <span className="truncate font-semibold text-slate-700">{sub.planName}</span>
                              <span className="shrink-0 text-[11px] text-slate-500">
                                {sub.status} · s/d {formatDate(sub.expiresAt)}
                              </span>
                            </li>
                          ))
                        )}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-slate-200 p-4">
                      <h4 className="font-extrabold text-public-navy">
                        Riwayat Transaksi ({detailUser.orders.length})
                      </h4>
                      <ul className="mt-2.5 space-y-2">
                        {detailUser.orders.length === 0 ? (
                          <li className="text-slate-400">Belum ada transaksi.</li>
                        ) : (
                          detailUser.orders.map((ord) => (
                            <li key={ord.orderCode} className="flex items-center justify-between gap-2">
                              <span className="truncate font-semibold text-slate-700">{ord.itemTitle}</span>
                              <span className="shrink-0 font-bold text-public-navy">
                                {formatIdr(ord.totalIdr)} ({ord.status})
                              </span>
                            </li>
                          ))
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
