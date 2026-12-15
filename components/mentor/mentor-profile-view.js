"use client";

import Link from "next/link";
import { useState } from "react";
import { LoaderCircle, Save, ShieldCheck, UserCheck } from "lucide-react";

export default function MentorProfileView({ initialProfile }) {
  const [profile, setProfile] = useState(initialProfile);
  const [expertise, setExpertise] = useState(initialProfile?.expertise || "");
  const [bio, setBio] = useState(initialProfile?.bio || "");
  const [portfolioUrl, setPortfolioUrl] = useState(initialProfile?.portfolioUrl || "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  async function handleSave(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch("/api/mentor/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expertise, bio, portfolioUrl }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", text: json?.message || "Gagal memperbarui profil mentor." });
        return;
      }
      if (json.data) setProfile(json.data);
      setFeedback({ type: "success", text: json.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.85fr)]">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_10px_28px_rgba(16,43,85,.04)]">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-[#105fbe]">
            <UserCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-public-navy">
              Profil Keahlian &amp; Spesialisasi Mentor
            </h2>
            <p className="text-xs text-slate-500">
              Informasi ini tampil pada profil mentoring dan diverifikasi oleh Administrator.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block font-bold text-slate-700">Bidang Keahlian</label>
            <input
              type="text"
              value={expertise}
              onChange={(e) => setExpertise(e.target.value)}
              placeholder="Contoh: Web Development, React, UI/UX Design"
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700">Portofolio / LinkedIn URL</label>
            <input
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://yourportfolio.com"
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700">Bio Mentoring</label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Ceritakan pengalaman industri dan fokus bimbingan Anda..."
              className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-public-navy"
            />
          </div>

          {feedback.text && (
            <p
              role="alert"
              className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                feedback.type === "error"
                  ? "border border-rose-200 bg-rose-50 text-rose-800"
                  : "border border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              {feedback.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white hover:bg-[#0b4f9c] disabled:opacity-60 sm:text-sm"
          >
            {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Simpan Profil Keahlian
          </button>
        </form>
      </section>

      <section className="space-y-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_10px_28px_rgba(16,43,85,.04)]">
          <div className="flex items-center gap-2 text-sm font-extrabold text-public-navy">
            <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            Status Verifikasi Mentor
          </div>
          <p className="mt-3">
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-extrabold ${
                profile?.verificationStatus === "VERIFIED"
                  ? "bg-emerald-100 text-emerald-800"
                  : profile?.verificationStatus === "REJECTED"
                    ? "bg-rose-100 text-rose-800"
                    : "bg-amber-100 text-amber-800"
              }`}
            >
              {profile?.verificationStatus || "PENDING"}
            </span>
          </p>
          {profile?.verificationNotes && (
            <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <strong className="text-public-navy">Catatan Admin:</strong>{" "}
              {profile.verificationNotes}
            </p>
          )}
          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-600">
              Untuk mengganti foto profil, password, atau pengaturan notifikasi pribadi, gunakan
              Account Center.
            </p>
            <Link
              href="/profile"
              className="mt-3 inline-flex h-10 items-center rounded-xl border border-slate-200 px-4 text-xs font-bold text-public-navy hover:border-[#105fbe] hover:text-[#105fbe]"
            >
              Buka Account Center
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
