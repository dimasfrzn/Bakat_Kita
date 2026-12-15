"use client";

import { Camera, Globe } from "lucide-react";
import { getUserInitials } from "@/components/auth/profile-avatar-dropdown";
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  TikTokIcon,
} from "@/components/profile/account-center-helpers";

export default function AccountProfileTab({
  isAdmin,
  savedProfile,
  avatarUrl,
  displayInitials,
  fullName,
  headline,
  bio,
  portfolioUrl,
  instagramUrl,
  linkedinUrl,
  githubUrl,
  tiktokUrl,
  savingProfile,
  uploadingAvatar,
  profileFeedback,
  onChangeFullName,
  onChangeHeadline,
  onChangeBio,
  onChangePortfolioUrl,
  onChangeInstagramUrl,
  onChangeLinkedinUrl,
  onChangeGithubUrl,
  onChangeTiktokUrl,
  onTriggerAvatarUpload,
  onSubmit,
  onReset,
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold text-public-navy">Profil Saya</h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Kelola informasi pribadi dan tampilkan identitas kamu di BakatKita.
        </p>
      </div>

      <div className="min-w-0 rounded-3xl border border-sky-100 bg-white p-5 shadow-sm sm:p-6">
        <div className={`grid min-w-0 gap-6 ${!isAdmin ? "xl:grid-cols-[minmax(0,1.25fr)_minmax(0,320px)]" : ""}`}>
          <form onSubmit={onSubmit} className="min-w-0 space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-public-navy">
                {isAdmin ? "Pengaturan Akun Administrator" : "Informasi Pribadi"}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {isAdmin
                  ? "Perbarui foto profil dan nama tampilan akun administrator."
                  : "Perbarui data diri dan informasi profil kamu."}
              </p>
            </div>

            {isAdmin && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-100 bg-sky-50/60 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white text-sm font-extrabold text-[#105fbe] shadow-xs">
                    {avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={avatarUrl} alt={fullName || "Admin"} className="h-full w-full object-cover" />
                    ) : (
                      displayInitials
                    )}
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-public-navy">Foto Profil Administrator</p>
                    <p className="text-slate-500">Format JPG, PNG, atau WEBP (maks. 2 MB)</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onTriggerAvatarUpload}
                  disabled={uploadingAvatar}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-bold text-[#105fbe] shadow-xs ring-1 ring-sky-200 transition hover:bg-sky-50"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  {uploadingAvatar ? "Mengunggah..." : "Ganti Foto Profil"}
                </button>
              </div>
            )}

            <div>
              <label
                htmlFor="profile-fullname"
                className="block text-xs font-bold text-slate-700"
              >
                Nama Lengkap <span className="text-rose-600">*</span>
              </label>
              <input
                id="profile-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => onChangeFullName(e.target.value)}
                maxLength={120}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#105fbe] focus:ring-2 focus:ring-sky-100"
              />
            </div>

            {isAdmin && (
              <div>
                <label className="block text-xs font-bold text-slate-700">Email Administrator</label>
                <input
                  type="email"
                  disabled
                  value={savedProfile?.email || ""}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
                />
              </div>
            )}

            {!isAdmin && (
              <>
                <div>
                  <label
                    htmlFor="profile-headline"
                    className="block text-xs font-bold text-slate-700"
                  >
                    Headline
                  </label>
                  <input
                    id="profile-headline"
                    type="text"
                    value={headline}
                    onChange={(e) => onChangeHeadline(e.target.value)}
                    placeholder="Contoh: Frontend Developer Learner"
                    maxLength={160}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#105fbe] focus:ring-2 focus:ring-sky-100"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="profile-bio"
                      className="block text-xs font-bold text-slate-700"
                    >
                      Bio
                    </label>
                    <span className="text-[11px] font-medium text-slate-400">
                      {bio.length}/250
                    </span>
                  </div>
                  <textarea
                    id="profile-bio"
                    rows={4}
                    value={bio}
                    onChange={(e) => onChangeBio(e.target.value.slice(0, 250))}
                    placeholder="Ceritakan minat karier dan fokus belajarmu..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-[#105fbe] focus:ring-2 focus:ring-sky-100"
                  />
                </div>

                <div className="space-y-3 pt-1">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                    Tautan Profesional
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="profile-portfolio"
                        className="block text-xs font-bold text-slate-700"
                      >
                        Portfolio / Personal Website
                      </label>
                      <div className="relative mt-1.5">
                        <Globe
                          className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#105fbe]"
                          aria-hidden="true"
                        />
                        <input
                          id="profile-portfolio"
                          type="url"
                          value={portfolioUrl}
                          onChange={(e) => onChangePortfolioUrl(e.target.value)}
                          placeholder="https://yourportfolio.com"
                          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-[#105fbe] focus:ring-2 focus:ring-sky-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="profile-instagram"
                        className="block text-xs font-bold text-slate-700"
                      >
                        Instagram
                      </label>
                      <div className="relative mt-1.5">
                        <InstagramIcon
                          className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#E1306C]"
                        />
                        <input
                          id="profile-instagram"
                          type="url"
                          value={instagramUrl}
                          onChange={(e) => onChangeInstagramUrl(e.target.value)}
                          placeholder="https://instagram.com/username"
                          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-[#105fbe] focus:ring-2 focus:ring-sky-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="profile-linkedin"
                        className="block text-xs font-bold text-slate-700"
                      >
                        LinkedIn
                      </label>
                      <div className="relative mt-1.5">
                        <LinkedInIcon
                          className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#0a66c2]"
                        />
                        <input
                          id="profile-linkedin"
                          type="url"
                          value={linkedinUrl}
                          onChange={(e) => onChangeLinkedinUrl(e.target.value)}
                          placeholder="https://linkedin.com/in/username"
                          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-[#105fbe] focus:ring-2 focus:ring-sky-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="profile-github"
                        className="block text-xs font-bold text-slate-700"
                      >
                        GitHub
                      </label>
                      <div className="relative mt-1.5">
                        <GitHubIcon
                          className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-800"
                        />
                        <input
                          id="profile-github"
                          type="url"
                          value={githubUrl}
                          onChange={(e) => onChangeGithubUrl(e.target.value)}
                          placeholder="https://github.com/username"
                          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-[#105fbe] focus:ring-2 focus:ring-sky-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="profile-tiktok"
                        className="block text-xs font-bold text-slate-700"
                      >
                        TikTok
                      </label>
                      <div className="relative mt-1.5">
                        <TikTokIcon
                          className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-900"
                        />
                        <input
                          id="profile-tiktok"
                          type="url"
                          value={tiktokUrl}
                          onChange={(e) => onChangeTiktokUrl(e.target.value)}
                          placeholder="https://tiktok.com/@username"
                          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-[#105fbe] focus:ring-2 focus:ring-sky-100"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {profileFeedback.message ? (
              <p
                role="status"
                className={`rounded-xl px-4 py-2.5 text-xs font-semibold ${
                  profileFeedback.type === "error"
                    ? "border border-rose-200 bg-rose-50 text-rose-700"
                    : "border border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
              >
                {profileFeedback.message}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] disabled:opacity-60"
              >
                {savingProfile ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Batal
              </button>
            </div>
          </form>

          {/* LIVE PREVIEW PROFIL */}
          {!isAdmin && (
            <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-[#fbfdff] p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-public-navy">
                  Tampilan Profil
                </h3>
                <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  Preview
                </span>
              </div>

              <div className="mt-4 min-w-0 overflow-hidden rounded-2xl border border-sky-100 bg-gradient-to-b from-[#eef5ff] via-white to-white p-5 text-center shadow-xs">
                <div className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-sky-100 text-xl font-extrabold text-[#105fbe] shadow-sm">
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt={fullName || "Preview Avatar"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getUserInitials(fullName)
                  )}
                </div>
                <h4 className="mt-3 w-full text-base font-extrabold text-public-navy [overflow-wrap:anywhere]">
                  {fullName.trim() || "Nama Lengkap"}
                </h4>
                <p className="mt-1 w-full text-xs font-medium leading-5 text-slate-500 [overflow-wrap:anywhere]">
                  {headline.trim() || "Headline belum diisi"}
                </p>
                <p className="mt-3 w-full whitespace-pre-line text-xs leading-relaxed text-slate-600 [overflow-wrap:anywhere]">
                  {bio.trim() || "Bio singkat kamu akan tampil di sini."}
                </p>

                {(portfolioUrl.trim() ||
                  instagramUrl.trim() ||
                  linkedinUrl.trim() ||
                  githubUrl.trim() ||
                  tiktokUrl.trim()) && (
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                    {portfolioUrl.trim() && (
                      <a
                        href={portfolioUrl.trim()}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Portfolio / Personal Website"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#105fbe] hover:bg-sky-50"
                      >
                        <Globe className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}
                    {instagramUrl.trim() && (
                      <a
                        href={instagramUrl.trim()}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Instagram"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#E1306C] hover:bg-pink-50"
                      >
                        <InstagramIcon className="h-4 w-4" />
                      </a>
                    )}
                    {linkedinUrl.trim() && (
                      <a
                        href={linkedinUrl.trim()}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="LinkedIn"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#0a66c2] hover:bg-sky-50"
                      >
                        <LinkedInIcon className="h-4 w-4" />
                      </a>
                    )}
                    {githubUrl.trim() && (
                      <a
                        href={githubUrl.trim()}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="GitHub"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-100"
                      >
                        <GitHubIcon className="h-4 w-4" />
                      </a>
                    )}
                    {tiktokUrl.trim() && (
                      <a
                        href={tiktokUrl.trim()}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="TikTok"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-900 hover:bg-slate-100"
                      >
                        <TikTokIcon className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
