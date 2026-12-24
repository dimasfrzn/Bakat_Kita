"use client";

import { Camera, Crown, LoaderCircle } from "lucide-react";

export default function AccountCenterSidebar({
  avatarUrl,
  displayInitials,
  savedProfile,
  isAdmin,
  isMentor,
  isLearner,
  isPremiumMember,
  visibleTabs = [],
  activeTab,
  onSelectTab,
  fileInputRef,
  uploadingAvatar,
  avatarFeedback,
  onAvatarChange,
  onTriggerAvatarUpload,
}) {
  return (
    <aside className="min-w-0 w-full rounded-3xl border border-sky-100 bg-white p-4 shadow-[0_8px_24px_rgba(16,43,85,.045)] sm:p-5">
      <div className="flex flex-col items-center border-b border-slate-100 pb-5 text-center">
        <div className="relative">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-sky-50 bg-sky-100 text-2xl font-extrabold text-[#105fbe] shadow-sm">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={savedProfile?.fullName || "Avatar"}
                className="h-full w-full object-cover"
              />
            ) : (
              displayInitials
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onAvatarChange}
            className="sr-only"
            aria-label="Unggah foto profil dari dokumen atau galeri"
          />
          <button
            type="button"
            onClick={onTriggerAvatarUpload}
            disabled={uploadingAvatar}
            aria-label="Ubah foto profil"
            title="Unggah foto dari dokumen/galeri"
            className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#105fbe] text-white shadow-sm transition hover:bg-[#0b4f9c] disabled:opacity-60"
          >
            {uploadingAvatar ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Camera className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {avatarFeedback.message ? (
          <p
            role="status"
            className={`mt-2 text-xs font-semibold ${
              avatarFeedback.type === "error" ? "text-rose-600" : "text-emerald-700"
            }`}
          >
            {avatarFeedback.message}
          </p>
        ) : null}

        <h2 className="mt-3 w-full text-base font-extrabold text-public-navy [overflow-wrap:anywhere]">
          {savedProfile?.fullName || (isAdmin ? "Administrator" : isMentor ? "Mentor" : "Peserta")}
        </h2>
        <p className="mt-0.5 w-full text-xs leading-5 text-slate-500 [overflow-wrap:anywhere]">
          {isAdmin
            ? "Administrator BakatKita"
            : isMentor
              ? savedProfile?.headline || "Mentor BakatKita"
              : savedProfile?.headline || "Peserta BakatKita"}
        </p>

        <span
          className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
            isAdmin
              ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
              : isMentor
                ? "bg-cyan-50 text-[#0e8f89] ring-1 ring-cyan-200"
                : isPremiumMember
                  ? "bg-sky-50 text-[#105fbe] ring-1 ring-sky-200"
                  : "bg-slate-100 text-slate-600"
          }`}
        >
          {isLearner && isPremiumMember ? <Crown className="h-3.5 w-3.5" aria-hidden="true" /> : null}
          {isAdmin
            ? "Administrator"
            : isMentor
              ? "Mentor"
              : isPremiumMember
                ? "Member Premium"
                : "Akun Reguler"}
        </span>
      </div>

      <nav
        aria-label="Navigasi Account Center"
        className="mt-4 flex flex-wrap gap-1.5 lg:flex-col"
      >
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition sm:px-3.5 sm:py-2.5 sm:text-sm ${
                active
                  ? "bg-sky-50 text-[#105fbe] ring-1 ring-sky-200/80"
                  : "text-slate-600 hover:bg-slate-50 hover:text-public-navy"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </span>
              {tab.badge ? (
                <span className="rounded-md bg-violet-100 px-1.5 py-0.5 text-[10px] font-extrabold text-violet-700">
                  {tab.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
