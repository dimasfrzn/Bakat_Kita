"use client";

import { useState } from "react";
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Plus,
  Search,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";

const VERIFICATION_TABS = [
  { key: "", label: "Semua Mentor" },
  { key: "VERIFIED", label: "Terverifikasi" },
  { key: "PENDING", label: "Menunggu Verifikasi" },
  { key: "REJECTED", label: "Ditolak" },
];

function VerificationBadge({ status }) {
  const s = String(status || "PENDING").toUpperCase();
  if (s === "VERIFIED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
        VERIFIED
      </span>
    );
  }
  if (s === "REJECTED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
        REJECTED
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      PENDING
    </span>
  );
}

export default function AdminMentorsView({ initialData }) {
  const [items, setItems] = useState(initialData?.items || []);
  const [summary, setSummary] = useState(
    initialData?.mentorSummary || { ALL: 0, PENDING: 0, VERIFIED: 0, REJECTED: 0 }
  );
  const [verificationTab, setVerificationTab] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Edit/Verify Mentor Modal
  const [selected, setSelected] = useState(null);
  const [editForm, setEditForm] = useState({
    status: "ACTIVE",
    verificationStatus: "VERIFIED",
    expertise: "",
    bio: "",
    portfolioUrl: "",
    verificationNotes: "",
  });
  const [saving, setSaving] = useState(false);

  // Add Mentor Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    fullName: "",
    email: "",
    password: "",
    expertise: "",
    bio: "",
    portfolioUrl: "",
  });
  const [creating, setCreating] = useState(false);

  // Program Assignment Modal
  const [assignTarget, setAssignTarget] = useState(null);
  const [assignPrograms, setAssignPrograms] = useState([]);
  const [selectedProgramIds, setSelectedProgramIds] = useState([]);
  const [assignLoading, setAssignLoading] = useState(false);
  const [assignSaving, setAssignSaving] = useState(false);

  async function openAssignModal(mentorRow) {
    setAssignTarget(mentorRow);
    setAssignPrograms([]);
    setSelectedProgramIds([]);
    setAssignLoading(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch(`/api/admin/mentors/${mentorRow.id}/assignments`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal memuat penugasan program." });
        setAssignTarget(null);
        return;
      }
      const progs = json.data?.programs || [];
      setAssignPrograms(progs);
      setSelectedProgramIds(progs.filter((p) => p.isAssigned).map((p) => p.programId));
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat memuat program." });
      setAssignTarget(null);
    } finally {
      setAssignLoading(false);
    }
  }

  async function handleSaveAssignments(e) {
    e.preventDefault();
    if (!assignTarget || assignSaving) return;
    setAssignSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch(`/api/admin/mentors/${assignTarget.id}/assignments`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programIds: selectedProgramIds }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal menyimpan penugasan program." });
        return;
      }
      setFeedback({ type: "success", text: json.message || "Penugasan program mentor diperbarui." });
      setAssignTarget(null);
      await fetchMentors();
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan." });
    } finally {
      setAssignSaving(false);
    }
  }

  async function fetchMentors({ vStatus = verificationTab, q = search } = {}) {
    setLoading(true);
    setFeedback({ type: "", text: "" });
    try {
      const sp = new URLSearchParams({ role: "MENTOR", limit: "30" });
      if (vStatus) sp.set("verificationStatus", vStatus);
      if (q.trim()) sp.set("search", q.trim());
      const res = await fetch(`/api/admin/users?${sp.toString()}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal memuat data mentor." });
      } else {
        setItems(json.data.items || []);
        if (json.data.mentorSummary) setSummary(json.data.mentorSummary);
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan." });
    } finally {
      setLoading(false);
    }
  }

  function openManageModal(mentorRow) {
    setSelected(mentorRow);
    setEditForm({
      status: mentorRow.status || "ACTIVE",
      verificationStatus: mentorRow.mentor?.verificationStatus || "PENDING",
      expertise: mentorRow.mentor?.expertise || "",
      bio: mentorRow.mentor?.bio || "",
      portfolioUrl: mentorRow.mentor?.portfolioUrl || "",
      verificationNotes: mentorRow.mentor?.verificationNotes || "",
    });
  }

  async function handleSaveMentor(e) {
    e.preventDefault();
    if (!selected || saving) return;
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch(`/api/admin/users/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "MENTOR", ...editForm }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal memperbarui data mentor." });
      } else {
        setFeedback({ type: "success", text: "Profil dan verifikasi mentor berhasil diperbarui." });
        setSelected(null);
        await fetchMentors();
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat menyimpan." });
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateMentor(e) {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...createForm, role: "MENTOR" }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal menambahkan mentor." });
      } else {
        setFeedback({ type: "success", text: "Akun mentor baru berhasil dibuat dan diverifikasi." });
        setCreateOpen(false);
        setCreateForm({ fullName: "", email: "", password: "", expertise: "", bio: "", portfolioUrl: "" });
        await fetchMentors();
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan." });
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Mentor", value: summary.ALL, icon: UserCheck, tone: "bg-sky-100 text-[#105fbe]" },
          { label: "Terverifikasi", value: summary.VERIFIED, icon: CheckCircle2, tone: "bg-emerald-100 text-emerald-700" },
          { label: "Menunggu Verifikasi", value: summary.PENDING, icon: Clock, tone: "bg-amber-100 text-amber-700" },
          { label: "Ditolak", value: summary.REJECTED, icon: XCircle, tone: "bg-rose-100 text-rose-700" },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.04)]"
          >
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-extrabold text-public-navy">{value}</p>
            </div>
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        ))}
      </div>

      {/* Header + Filter */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.04)] sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-extrabold text-public-navy">
              Kelola Mentor (Administratif &amp; Verifikasi)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Verifikasi profil mentor, bidang keahlian, dan status akun operasional.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-4 text-xs font-bold text-white hover:bg-[#0b4f9c]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Mentor
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {VERIFICATION_TABS.map((tab) => (
              <button
                key={tab.key || "ALL"}
                type="button"
                onClick={() => {
                  setVerificationTab(tab.key);
                  fetchMentors({ vStatus: tab.key });
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  verificationTab === tab.key
                    ? "bg-[#105fbe] text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:text-[#105fbe]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchMentors();
            }}
            className="flex gap-2"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari mentor / keahlian..."
                className="h-9 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-xs text-public-navy sm:w-56"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="h-9 rounded-xl bg-slate-900 px-3.5 text-xs font-bold text-white"
            >
              Cari
            </button>
          </form>
        </div>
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

      {/* Mentor Cards Grid */}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Belum ada akun mentor yang terdaftar atau cocok dengan filter. Klik{" "}
          <strong>Tambah Mentor</strong> untuk mendaftarkan mentor pertama.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((m) => (
            <div
              key={m.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-extrabold text-public-navy">{m.fullName}</h3>
                  <p className="truncate text-[11px] text-slate-400">{m.email}</p>
                </div>
                <VerificationBadge status={m.mentor?.verificationStatus} />
              </div>

              <div className="mt-3 flex-1 space-y-2 text-xs">
                <p className="font-semibold text-[#105fbe]">
                  {m.mentor?.expertise || "Bidang keahlian belum diisi"}
                </p>
                <p className="line-clamp-3 leading-5 text-slate-600">
                  {m.mentor?.bio || "Belum ada ringkasan bio mentor."}
                </p>
                {m.mentor?.portfolioUrl && (
                  <a
                    href={m.mentor.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#105fbe] hover:underline"
                  >
                    Portfolio Mentor
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                <div className="flex flex-col gap-0.5">
                  <span className="font-bold text-slate-500">Status Akun: {m.status}</span>
                  <span className="text-[11px] font-semibold text-[#105fbe]">
                    Program Ditugaskan: {m.mentor?.assignedPrograms ?? 0}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openAssignModal(m)}
                    className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 font-bold text-slate-700 transition hover:border-[#105fbe] hover:text-[#105fbe]"
                  >
                    Atur Program
                  </button>
                  <button
                    type="button"
                    onClick={() => openManageModal(m)}
                    className="rounded-xl bg-sky-50 px-3 py-1.5 font-bold text-[#105fbe] transition hover:bg-sky-100"
                  >
                    Verifikasi &amp; Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Program Assignment Modal */}
      {assignTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-public-navy">Atur Penugasan Program Mentor</h3>
                <p className="text-xs text-slate-500">{assignTarget.fullName} · {assignTarget.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setAssignTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {assignTarget.mentor?.verificationStatus !== "VERIFIED" || assignTarget.status !== "ACTIVE" ? (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                Mentor harus berstatus ACTIVE dan VERIFIED sebelum dapat ditugaskan ke program pembelajaran.
              </div>
            ) : null}

            <form onSubmit={handleSaveAssignments} className="mt-4 space-y-3">
              {assignLoading ? (
                <p className="py-6 text-center text-xs font-semibold text-slate-500">Memuat daftar program...</p>
              ) : assignPrograms.length === 0 ? (
                <p className="py-6 text-center text-xs font-semibold text-slate-500">Belum ada program aktif.</p>
              ) : (
                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                  {assignPrograms.map((prog) => {
                    const checked = selectedProgramIds.includes(prog.programId);
                    const disabled =
                      !prog.programActive ||
                      assignTarget.mentor?.verificationStatus !== "VERIFIED" ||
                      assignTarget.status !== "ACTIVE";
                    return (
                      <label
                        key={prog.programId}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3 text-xs transition ${
                          checked ? "border-[#105fbe] bg-sky-50/50" : "border-slate-200 bg-white"
                        } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            disabled={disabled}
                            checked={checked}
                            onChange={(e) => {
                              setSelectedProgramIds((prev) =>
                                e.target.checked
                                  ? [...prev, prog.programId]
                                  : prev.filter((id) => id !== prog.programId)
                              );
                            }}
                            className="h-4 w-4 rounded border-slate-300 text-[#105fbe]"
                          />
                          <div>
                            <p className="font-bold text-public-navy">{prog.title}</p>
                            <p className="text-[11px] text-slate-500">{prog.categoryLabel}</p>
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            prog.isAssigned
                              ? "bg-emerald-50 text-emerald-700"
                              : prog.hasHistoryRow
                                ? "bg-amber-50 text-amber-700"
                                : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {prog.isAssigned ? "Aktif" : prog.hasHistoryRow ? "Dicabut" : "Tidak Aktif"}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setAssignTarget(null)}
                  className="h-10 rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={assignLoading || assignSaving}
                  className="h-10 rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white disabled:opacity-60"
                >
                  {assignSaving ? "Menyimpan..." : "Simpan Penugasan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage / Verify Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-public-navy">Verifikasi &amp; Profil Mentor</h3>
                <p className="text-xs text-slate-500">{selected.fullName}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMentor} className="mt-4 space-y-3 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-bold text-slate-600">Status Verifikasi</label>
                  <select
                    value={editForm.verificationStatus}
                    onChange={(e) => setEditForm({ ...editForm, verificationStatus: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="VERIFIED">VERIFIED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-600">Status Akun</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-600">Bidang Keahlian / Spesialisasi</label>
                <input
                  type="text"
                  value={editForm.expertise}
                  onChange={(e) => setEditForm({ ...editForm, expertise: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600">URL Portfolio</label>
                <input
                  type="url"
                  value={editForm.portfolioUrl}
                  onChange={(e) => setEditForm({ ...editForm, portfolioUrl: e.target.value })}
                  placeholder="https://..."
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600">Bio Mentor</label>
                <textarea
                  rows={3}
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-public-navy"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600">Catatan Verifikasi Admin</label>
                <input
                  type="text"
                  value={editForm.verificationNotes}
                  onChange={(e) => setEditForm({ ...editForm, verificationNotes: e.target.value })}
                  placeholder="Catatan internal verifikasi"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="h-10 rounded-xl border border-slate-200 px-4 font-bold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-xl bg-[#105fbe] px-4 font-bold text-white hover:bg-[#0b4f9c] disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Mentor Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-public-navy">Tambah Akun Mentor</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateMentor} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-600">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={createForm.fullName}
                  onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })}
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
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600">Bidang Keahlian</label>
                <input
                  type="text"
                  required
                  value={createForm.expertise}
                  onChange={(e) => setCreateForm({ ...createForm, expertise: e.target.value })}
                  placeholder="Contoh: Data Analytics & SQL"
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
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
                  {creating ? "Menyimpan..." : "Simpan Mentor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
