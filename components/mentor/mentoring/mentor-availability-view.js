"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

const DAYS = [
  { value: 1, label: "Senin" },
  { value: 2, label: "Selasa" },
  { value: 3, label: "Rabu" },
  { value: 4, label: "Kamis" },
  { value: 5, label: "Jumat" },
  { value: 6, label: "Sabtu" },
  { value: 0, label: "Minggu" },
];

const FALLBACK_CATEGORIES = [
  { code: "CAREER_CONSULTATION", name: "Career Consultation" },
  { code: "PROJECT_MENTORING", name: "Project Mentoring" },
  { code: "HUMAN_CV_REVIEW", name: "Human CV Review" },
  { code: "INTERVIEW_PREP", name: "Interview Preparation" },
];

export default function MentorAvailabilityView() {
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [settings, setSettings] = useState({
    isMentoringEnabled: false,
    maxSessionsPerDay: 4,
    acceptedCategories: [],
  });
  const [weekly, setWeekly] = useState([]);
  const [overrides, setOverrides] = useState([]);
  const [overrideDateWib, setOverrideDateWib] = useState("");
  const [overrideMode, setOverrideMode] = useState("CLOSED");
  const [overrideReason, setOverrideReason] = useState("");
  const [overrideWindows, setOverrideWindows] = useState([{ startTimeWib: "09:00", endTimeWib: "11:00" }]);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/mentor/mentoring/settings", { credentials: "same-origin" }).then((r) =>
        r.json().then((json) => ({ ok: r.ok, json }))
      ),
      fetch("/api/mentor/mentoring/availability", { credentials: "same-origin" }).then((r) =>
        r.json().then((json) => ({ ok: r.ok, json }))
      ),
    ])
      .then(([sRes, aRes]) => {
        if (!active) return;
        if (!sRes.ok || !sRes.json?.success) {
          setFeedback({
            type: "error",
            message: sRes.json?.message || "Gagal memuat pengaturan mentoring.",
          });
          return;
        }
        setSettings(sRes.json.settings);
        if (Array.isArray(sRes.json.categories) && sRes.json.categories.length > 0) {
          setCategories(sRes.json.categories);
        }
        if (!aRes.ok || !aRes.json?.success) {
          setFeedback({
            type: "error",
            message: aRes.json?.message || "Gagal memuat jadwal ketersediaan.",
          });
          return;
        }
        setWeekly(aRes.json.availability?.weeklyAvailability || []);
        setOverrides(aRes.json.availability?.overrides || []);
      })
      .catch(() => {
        if (active) {
          setFeedback({ type: "error", message: "Koneksi bermasalah saat memuat jadwal mentoring." });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveSettings(e) {
    e.preventDefault();
    if (savingKey) return;
    setSavingKey("settings");
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch("/api/mentor/mentoring/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Gagal menyimpan pengaturan." });
        return;
      }
      setSettings(json.settings);
      setFeedback({ type: "success", message: "Pengaturan Mentoring berhasil disimpan." });
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat menyimpan pengaturan." });
    } finally {
      setSavingKey("");
    }
  }

  async function saveWeekly() {
    if (savingKey) return;
    setSavingKey("weekly");
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch("/api/mentor/mentoring/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ action: "REPLACE_WEEKLY", weeklyAvailability: weekly }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Gagal menyimpan jadwal mingguan." });
        return;
      }
      setWeekly(json.availability?.weeklyAvailability || []);
      setFeedback({ type: "success", message: "Jadwal mingguan berhasil disimpan." });
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat menyimpan jadwal mingguan." });
    } finally {
      setSavingKey("");
    }
  }

  async function saveOverride(e) {
    e.preventDefault();
    if (savingKey) return;
    setSavingKey("override");
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch("/api/mentor/mentoring/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          action: "UPSERT_OVERRIDE",
          overrideDateWib,
          overrideMode,
          reason: overrideReason,
          windows: overrideMode === "CUSTOM_WINDOWS" ? overrideWindows : [],
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Gagal menyimpan override tanggal." });
        return;
      }
      setOverrides(json.availability?.overrides || []);
      setOverrideDateWib("");
      setOverrideReason("");
      setFeedback({ type: "success", message: "Override tanggal berhasil disimpan." });
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat menyimpan override tanggal." });
    } finally {
      setSavingKey("");
    }
  }

  async function deleteOverride(dateStr) {
    if (savingKey) return;
    setSavingKey(`delete-${dateStr}`);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch("/api/mentor/mentoring/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ action: "DELETE_OVERRIDE", overrideDateWib: dateStr }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Gagal menghapus override tanggal." });
        return;
      }
      setOverrides(json.availability?.overrides || []);
      setFeedback({ type: "success", message: `Override tanggal ${dateStr} berhasil dihapus.` });
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat menghapus override." });
    } finally {
      setSavingKey("");
    }
  }

  if (loading) {
    return <p className="text-sm text-slate-600">Memuat pengaturan jadwal mentoring...</p>;
  }

  return (
    <div className="space-y-6">
      {feedback.message && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <form onSubmit={saveSettings} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-extrabold text-public-navy">1. Pengaturan Opt-In Mentoring</h2>
        <label className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <input
            type="checkbox"
            checked={settings.isMentoringEnabled}
            onChange={(e) => setSettings((s) => ({ ...s, isMentoringEnabled: e.target.checked }))}
          />
          Aktifkan Layanan Private Mentoring 1-on-1
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-700">Maksimal Sesi per Hari</label>
            <input
              type="number"
              min={1}
              max={12}
              value={settings.maxSessionsPerDay}
              onChange={(e) => setSettings((s) => ({ ...s, maxSessionsPerDay: Number(e.target.value) }))}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700">Kategori Layanan yang Diterima</label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {categories.map((cat) => {
                const checked = (settings.acceptedCategories || []).includes(cat.code);
                return (
                  <label key={cat.code} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        const prev = settings.acceptedCategories || [];
                        const next = e.target.checked
                          ? [...prev, cat.code]
                          : prev.filter((c) => c !== cat.code);
                        setSettings((s) => ({ ...s, acceptedCategories: next }));
                      }}
                    />
                    {cat.name}
                  </label>
                );
              })}
            </div>
          </div>
        </div>
        <button
          type="submit"
          disabled={Boolean(savingKey)}
          className="rounded-xl bg-[#105fbe] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
        >
          {savingKey === "settings" ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-public-navy">2. Jadwal Mingguan (WIB)</h2>
          <button
            type="button"
            onClick={() => setWeekly((w) => [...w, { dayOfWeek: 1, startTimeWib: "09:00", endTimeWib: "12:00", isActive: true }])}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Window
          </button>
        </div>
        <div className="space-y-2">
          {weekly.map((item, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-2">
              <select
                value={item.dayOfWeek}
                onChange={(e) =>
                  setWeekly((w) => w.map((r, i) => (i === idx ? { ...r, dayOfWeek: Number(e.target.value) } : r)))
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              >
                {DAYS.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
              <input
                type="time"
                value={item.startTimeWib}
                onChange={(e) =>
                  setWeekly((w) => w.map((r, i) => (i === idx ? { ...r, startTimeWib: e.target.value } : r)))
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <span className="text-xs">–</span>
              <input
                type="time"
                value={item.endTimeWib}
                onChange={(e) =>
                  setWeekly((w) => w.map((r, i) => (i === idx ? { ...r, endTimeWib: e.target.value } : r)))
                }
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => setWeekly((w) => w.filter((_, i) => i !== idx))}
                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={saveWeekly}
          disabled={Boolean(savingKey)}
          className="rounded-xl bg-[#105fbe] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
        >
          {savingKey === "weekly" ? "Menyimpan..." : "Simpan Jadwal Mingguan"}
        </button>
      </div>

      <form onSubmit={saveOverride} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-extrabold text-public-navy">3. Override Tanggal Khusus (WIB)</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="date"
            required
            value={overrideDateWib}
            onChange={(e) => setOverrideDateWib(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <select
            value={overrideMode}
            onChange={(e) => setOverrideMode(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
          >
            <option value="CLOSED">CLOSED (Libur / Tutup Seharian)</option>
            <option value="CUSTOM_WINDOWS">CUSTOM_WINDOWS (Multi-Rentang Jam)</option>
          </select>
          <input
            type="text"
            value={overrideReason}
            onChange={(e) => setOverrideReason(e.target.value)}
            placeholder="Alasan (opsional)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
        </div>

        {overrideMode === "CUSTOM_WINDOWS" && (
          <div className="space-y-2">
            {overrideWindows.map((win, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="time"
                  value={win.startTimeWib}
                  onChange={(e) =>
                    setOverrideWindows((arr) =>
                      arr.map((w, i) => (i === idx ? { ...w, startTimeWib: e.target.value } : w))
                    )
                  }
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
                <span>–</span>
                <input
                  type="time"
                  value={win.endTimeWib}
                  onChange={(e) =>
                    setOverrideWindows((arr) =>
                      arr.map((w, i) => (i === idx ? { ...w, endTimeWib: e.target.value } : w))
                    )
                  }
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setOverrideWindows((arr) => arr.filter((_, i) => i !== idx))}
                  className="text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setOverrideWindows((arr) => [...arr, { startTimeWib: "19:00", endTimeWib: "21:00" }])
              }
              className="text-xs font-bold text-[#105fbe]"
            >
              + Tambah Rentang Jam
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={Boolean(savingKey)}
          className="rounded-xl bg-[#105fbe] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
        >
          {savingKey === "override" ? "Menyimpan..." : "Simpan Override"}
        </button>

        {overrides.length > 0 && (
          <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
            {overrides.map((o) => (
              <div key={o.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                <span>
                  <strong>{o.overrideDateWib}</strong> • {o.overrideMode}{" "}
                  {o.windows?.length > 0 && `(${o.windows.map((w) => `${w.startTimeWib}-${w.endTimeWib}`).join(", ")})`}
                </span>
                <button
                  type="button"
                  disabled={Boolean(savingKey)}
                  onClick={() => deleteOverride(o.overrideDateWib)}
                  className="font-bold text-rose-600 disabled:opacity-50"
                >
                  {savingKey === `delete-${o.overrideDateWib}` ? "Menghapus..." : "Hapus"}
                </button>
              </div>
            ))}
          </div>
        )}
      </form>
    </div>
  );
}
