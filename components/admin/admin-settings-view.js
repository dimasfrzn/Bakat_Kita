"use client";

import { useState } from "react";
import { BellRing, Megaphone, Plus, Save, Settings } from "lucide-react";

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
  });
}

export default function AdminSettingsView({ initialData }) {
  const [settings, setSettings] = useState(initialData?.settings || []);
  const [announcements, setAnnouncements] = useState(initialData?.announcements || []);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Setting form
  const [settingKey, setSettingKey] = useState("");
  const [settingVal, setSettingVal] = useState("");
  const [settingDesc, setSettingDesc] = useState("");
  const [savingSetting, setSavingSetting] = useState(false);

  // Announcement form
  const [targetGroup, setTargetGroup] = useState("ALL");
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annLink, setAnnLink] = useState("");
  const [sendingAnn, setSendingAnn] = useState(false);

  async function refreshSettings() {
    const res = await fetch("/api/admin/settings", { cache: "no-store" });
    const json = await res.json();
    if (res.ok && json.success) {
      setSettings(json.data.settings || []);
      setAnnouncements(json.data.announcements || []);
    }
  }

  async function handleSaveSetting(e) {
    e.preventDefault();
    if (savingSetting) return;
    setSavingSetting(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: settingKey, value: settingVal, description: settingDesc }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal menyimpan pengaturan." });
      } else {
        setFeedback({ type: "success", text: "Pengaturan sistem berhasil disimpan." });
        setSettingKey("");
        setSettingVal("");
        setSettingDesc("");
        await refreshSettings();
      }
    } finally {
      setSavingSetting(false);
    }
  }

  async function handleSendAnnouncement(e) {
    e.preventDefault();
    if (sendingAnn) return;
    setSendingAnn(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetGroup,
          title: annTitle,
          body: annBody,
          linkUrl: annLink,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal mengirim pengumuman." });
      } else {
        setFeedback({ type: "success", text: json.message });
        setAnnTitle("");
        setAnnBody("");
        setAnnLink("");
        await refreshSettings();
      }
    } finally {
      setSendingAnn(false);
    }
  }

  return (
    <div className="space-y-4">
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

      <div className="grid gap-4 lg:grid-cols-2">
        {/* System Settings */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-[#105fbe]">
              <Settings className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-public-navy">Pengaturan Sistem (`system_settings`)</h2>
              <p className="text-xs text-slate-500">Konfigurasi parameter platform BakatKita.</p>
            </div>
          </div>

          <div className="space-y-2">
            {settings.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
                Belum ada key pengaturan tersimpan. Tambahkan di form bawah.
              </p>
            ) : (
              settings.map((s) => (
                <div
                  key={s.key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-mono font-bold text-[#105fbe]">{s.key}</p>
                    <p className="truncate font-semibold text-public-navy">{s.value}</p>
                    {s.description && <p className="text-[11px] text-slate-400">{s.description}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSettingKey(s.key);
                      setSettingVal(s.value);
                      setSettingDesc(s.description);
                    }}
                    className="shrink-0 rounded-lg bg-white px-2.5 py-1 font-bold text-slate-600 shadow-2xs hover:text-[#105fbe]"
                  >
                    Ubah
                  </button>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSaveSetting} className="space-y-2.5 border-t border-slate-100 pt-4 text-xs">
            <p className="flex items-center gap-1.5 font-extrabold text-public-navy">
              <Plus className="h-3.5 w-3.5 text-[#105fbe]" />
              Tambah / Perbarui Pengaturan
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                required
                value={settingKey}
                onChange={(e) => setSettingKey(e.target.value)}
                placeholder="Key (mis. max_avatar_mb)"
                className="h-9 rounded-xl border border-slate-200 px-3 font-mono text-public-navy"
              />
              <input
                type="text"
                required
                value={settingVal}
                onChange={(e) => setSettingVal(e.target.value)}
                placeholder="Nilai (mis. 5)"
                className="h-9 rounded-xl border border-slate-200 px-3 text-public-navy"
              />
            </div>
            <input
              type="text"
              value={settingDesc}
              onChange={(e) => setSettingDesc(e.target.value)}
              placeholder="Deskripsi singkat pengaturan (opsional)"
              className="h-9 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
            />
            <button
              type="submit"
              disabled={savingSetting}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#105fbe] px-4 font-bold text-white hover:bg-[#0b4f9c]"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              {savingSetting ? "Menyimpan..." : "Simpan Pengaturan"}
            </button>
          </form>
        </section>

        {/* Announcements */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-[#9a6a00]">
              <Megaphone className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-public-navy">Pengumuman (`notifications`)</h2>
              <p className="text-xs text-slate-500">Kirim pengumuman ke seluruh Peserta dan/atau Mentor terdaftar.</p>
            </div>
          </div>

          <form onSubmit={handleSendAnnouncement} className="space-y-2.5 text-xs">
            <select
              value={targetGroup}
              onChange={(e) => setTargetGroup(e.target.value)}
              className="h-9 w-full rounded-xl border border-slate-200 px-3 font-bold text-public-navy"
            >
              <option value="ALL">Semua Peserta &amp; Mentor</option>
              <option value="USER">Hanya Peserta</option>
              <option value="MENTOR">Hanya Mentor</option>
            </select>
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Judul pengumuman"
              className="h-9 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
            />
            <textarea
              rows={3}
              required
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Isi pengumuman..."
              className="w-full rounded-xl border border-slate-200 p-3 text-public-navy"
            />
            <input
              type="text"
              value={annLink}
              onChange={(e) => setAnnLink(e.target.value)}
              placeholder="Tautan tujuan (opsional, mis. /program)"
              className="h-9 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
            />
            <button
              type="submit"
              disabled={sendingAnn}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#105fbe] px-4 font-bold text-white hover:bg-[#0b4f9c]"
            >
              <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
              {sendingAnn ? "Mengirim..." : "Kirim Pengumuman"}
            </button>
          </form>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Riwayat Pengumuman Terkirim
            </h3>
            <div className="mt-2.5 max-h-56 space-y-2 overflow-y-auto">
              {announcements.length === 0 ? (
                <p className="text-xs text-slate-400">Belum ada pengumuman yang dikirim.</p>
              ) : (
                announcements.map((a) => (
                  <div key={a.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-public-navy">{a.title}</p>
                      <span className="shrink-0 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-[#105fbe]">
                        {a.recipientCount} penerima
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600">{a.body}</p>
                    <p className="mt-1 text-[10px] text-slate-400">{formatDateTime(a.sentAt)}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
