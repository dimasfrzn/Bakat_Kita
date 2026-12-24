"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  Bell,
  Crown,
  FileText,
  ReceiptText,
  ShieldCheck,
  User,
} from "lucide-react";

import { getUserInitials } from "@/components/auth/profile-avatar-dropdown";
import { computeRemainingDays } from "@/components/profile/account-center-helpers";
import AccountCenterSidebar from "@/components/profile/account-center-sidebar";
import AccountProfileTab from "@/components/profile/tabs/account-profile-tab";
import AccountSubscriptionTab from "@/components/profile/tabs/account-subscription-tab";
import AccountTransactionsTab from "@/components/profile/tabs/account-transactions-tab";
import AccountSecurityTab from "@/components/profile/tabs/account-security-tab";
import AccountNotificationsTab from "@/components/profile/tabs/account-notifications-tab";
import AccountCvReviewTab from "@/components/profile/tabs/account-cv-review-tab";

const ALL_TABS = [
  { id: "profil", label: "Profil Saya", icon: User, roles: ["USER", "MENTOR", "ADMIN"] },
  { id: "langganan", label: "Langganan", icon: Crown, roles: ["USER"] },
  { id: "transaksi", label: "Riwayat Transaksi", icon: ReceiptText, roles: ["USER"] },
  { id: "keamanan", label: "Keamanan Akun", icon: ShieldCheck, roles: ["USER", "MENTOR", "ADMIN"] },
  { id: "notifikasi", label: "Notifikasi", icon: Bell, roles: ["USER", "MENTOR", "ADMIN"] },
  { id: "cv-review", label: "Review CV AI", icon: FileText, badge: "AI", roles: ["USER"] },
];

const ROLE_BANNER_CONFIG = {
  ADMIN: {
    roleLabel: "Admin",
    tagline:
      "Kelola operasional platform, pengguna, program, dan aktivitas sistem di BakatKita.",
    avatar: "/images/profile/ava-user.png",
    avatarAlt: "Avatar Account Center BakatKita",
  },
  MENTOR: {
    roleLabel: "Mentor",
    tagline:
      "Kelola profil profesional, jadwal mentoring, peserta, dan evaluasi project di BakatKita.",
    avatar: "/images/profile/ava-user.png",
    avatarAlt: "Avatar Account Center BakatKita",
  },
  USER: {
    roleLabel: "User",
    tagline:
      "Kelola informasi akun, perjalanan belajar, langganan, dan persiapan kariermu di BakatKita.",
    avatar: "/images/profile/ava-user.png",
    avatarAlt: "Avatar Account Center BakatKita",
  },
};

export default function AccountCenterView({ initialData, initialTab = "profil" }) {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const role = initialData?.role || "USER";
  const isAdmin = role === "ADMIN";
  const isMentor = role === "MENTOR";
  const isLearner = role === "USER";
  const visibleTabs = ALL_TABS.filter((t) => t.roles.includes(role));

  const validTabIds = new Set(visibleTabs.map((t) => t.id));
  const [activeTab, setActiveTab] = useState(
    validTabIds.has(initialTab) ? initialTab : "profil"
  );

  const [savedProfile, setSavedProfile] = useState(initialData.profile);
  const [fullName, setFullName] = useState(initialData.profile?.fullName || "");
  const [headline, setHeadline] = useState(initialData.profile?.headline || "");
  const [bio, setBio] = useState(initialData.profile?.bio || "");
  const [portfolioUrl, setPortfolioUrl] = useState(initialData.profile?.portfolioUrl || "");
  const [instagramUrl, setInstagramUrl] = useState(initialData.profile?.instagramUrl || "");
  const [linkedinUrl, setLinkedinUrl] = useState(initialData.profile?.linkedinUrl || "");
  const [githubUrl, setGithubUrl] = useState(initialData.profile?.githubUrl || "");
  const [tiktokUrl, setTiktokUrl] = useState(initialData.profile?.tiktokUrl || "");

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState({ type: "", message: "" });

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarFeedback, setAvatarFeedback] = useState({ type: "", message: "" });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState({ type: "", message: "" });
  const [loggingOutAll, setLoggingOutAll] = useState(false);

  const [notifPrefs, setNotifPrefs] = useState(
    initialData?.notificationPrefs || {
      inAppAnnouncements: true,
      learningUpdates: true,
      securityAlerts: true,
    }
  );
  const [savingNotif, setSavingNotif] = useState(false);
  const [notifFeedback, setNotifFeedback] = useState({ type: "", message: "" });
  const loginHistory = initialData?.loginHistory || [];

  const activeSubscription = initialData.activeSubscription;
  const subscriptionHistory = initialData.subscriptionHistory || [];
  const transactions = initialData.transactions || [];
  const isPremiumMember = Boolean(activeSubscription?.hasActiveSubscription);
  const remainingDays = computeRemainingDays(activeSubscription?.effectiveExpiresAt);

  function selectTab(tabId) {
    setActiveTab(tabId);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tabId);
      window.history.replaceState(null, "", url.toString());
    }
  }

  function handleResetProfile() {
    setFullName(savedProfile?.fullName || "");
    setHeadline(savedProfile?.headline || "");
    setBio(savedProfile?.bio || "");
    setPortfolioUrl(savedProfile?.portfolioUrl || "");
    setInstagramUrl(savedProfile?.instagramUrl || "");
    setLinkedinUrl(savedProfile?.linkedinUrl || "");
    setGithubUrl(savedProfile?.githubUrl || "");
    setTiktokUrl(savedProfile?.tiktokUrl || "");
    setProfileFeedback({ type: "", message: "" });
  }

  async function handleProfileSubmit(event) {
    event.preventDefault();
    if (savingProfile) return;
    setProfileFeedback({ type: "", message: "" });
    setSavingProfile(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          fullName,
          headline,
          bio,
          portfolioUrl,
          instagramUrl,
          linkedinUrl,
          githubUrl,
          tiktokUrl,
        }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || "Gagal menyimpan profil.");
      }
      setSavedProfile(payload.profile);
      setProfileFeedback({
        type: "success",
        message: "Perubahan profil berhasil disimpan.",
      });
      router.refresh();
    } catch (err) {
      setProfileFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Gagal menyimpan profil.",
      });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    if (!file || uploadingAvatar) return;

    setAvatarFeedback({ type: "", message: "" });
    setUploadingAvatar(true);

    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const res = await fetch("/api/profile/avatar", {
        method: "POST",
        credentials: "same-origin",
        body: formData,
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || "Gagal mengunggah foto profil.");
      }
      setSavedProfile(payload.profile);
      setAvatarFeedback({
        type: "success",
        message: "Foto profil berhasil diperbarui.",
      });
      router.refresh();
    } catch (err) {
      setAvatarFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Gagal mengunggah foto profil.",
      });
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    if (savingPassword) return;
    setPasswordFeedback({ type: "", message: "" });
    setSavingPassword(true);
    try {
      const res = await fetch("/api/profile/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmNewPassword,
        }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || "Gagal mengubah password.");
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setPasswordFeedback({
        type: "success",
        message: "Password akun berhasil diubah.",
      });
    } catch (err) {
      setPasswordFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Gagal mengubah password.",
      });
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleLogoutAllDevices() {
    if (loggingOutAll) return;
    setLoggingOutAll(true);
    try {
      const res = await fetch("/api/profile/logout-all", {
        method: "POST",
        credentials: "same-origin",
      });
      if (res.ok) {
        router.push("/login");
        router.refresh();
      }
    } finally {
      setLoggingOutAll(false);
    }
  }

  async function handleSaveNotifPrefs(e) {
    e.preventDefault();
    if (savingNotif) return;
    setSavingNotif(true);
    setNotifFeedback({ type: "", message: "" });
    try {
      const res = await fetch("/api/profile/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(notifPrefs),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setNotifFeedback({ type: "error", text: json.message || "Gagal menyimpan pengaturan." });
      } else {
        setNotifFeedback({ type: "success", message: "Pengaturan notifikasi berhasil disimpan." });
      }
    } catch {
      setNotifFeedback({ type: "error", message: "Terjadi kesalahan jaringan." });
    } finally {
      setSavingNotif(false);
    }
  }

  const displayInitials = getUserInitials(savedProfile?.fullName || fullName);
  const avatarUrl = savedProfile?.avatarUrl || null;
  const bannerMeta = ROLE_BANNER_CONFIG[role] || ROLE_BANNER_CONFIG.USER;
  const BannerRoleIcon = isAdmin ? ShieldCheck : User;

  return (
    <main className="min-h-[calc(100vh-77px)] overflow-x-hidden bg-[#f4f8ff] px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-[270px_minmax(0,1fr)] lg:items-start">
        {/* SIDEBAR INTERNAL ACCOUNT CENTER */}
        <AccountCenterSidebar
          avatarUrl={avatarUrl}
          displayInitials={displayInitials}
          savedProfile={savedProfile}
          isAdmin={isAdmin}
          isMentor={isMentor}
          isLearner={isLearner}
          isPremiumMember={isPremiumMember}
          visibleTabs={visibleTabs}
          activeTab={activeTab}
          onSelectTab={selectTab}
          fileInputRef={fileInputRef}
          uploadingAvatar={uploadingAvatar}
          avatarFeedback={avatarFeedback}
          onAvatarChange={handleAvatarChange}
          onTriggerAvatarUpload={() => fileInputRef.current?.click()}
        />

        {/* AREA KONTEN UTAMA */}
        <div className="min-w-0 space-y-6">
          {/* HERO BANNER ACCOUNT CENTER — UNIFIED SKY BLUE → BLUE ELECTRIC WITH ROLE-SPECIFIC 3D AVATAR */}
          <section className="relative min-w-0 rounded-[1.85rem] p-[2px] shadow-[0_16px_40px_rgba(8,107,255,0.16),0_0_20px_rgba(56,189,248,0.16)]">
            {/* Running-Light Luminous Cyan-Blue Frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[1.85rem]"
            >
              <div
                className="stats-border-runner absolute left-1/2 top-1/2 h-[420%] w-[160%]"
                style={{
                  background:
                    "conic-gradient(from 0deg, rgba(125,211,252,0.45) 0deg, rgba(186,230,253,0.7) 65deg, rgba(255,255,255,1) 88deg, rgba(56,229,255,1) 104deg, rgba(8,107,255,0.45) 145deg, rgba(125,211,252,0.45) 245deg, rgba(255,255,255,1) 268deg, rgba(56,229,255,1) 284deg, rgba(125,211,252,0.45) 360deg)",
                }}
              />
            </div>

            {/* Inner Surface: Crisp Ice Sky Blue (Left) → Luminous Sky Blue & Blue Electric (Right) */}
            <div
              className="relative isolate grid min-w-0 items-center gap-4 overflow-hidden rounded-[1.72rem] px-5 pt-5 sm:grid-cols-[minmax(0,1.28fr)_minmax(215px,0.72fr)] sm:gap-5 sm:px-8 sm:pt-6"
              style={{
                background:
                  "linear-gradient(112deg, #F5FAFF 0%, #E7F4FF 34%, #B4E4FF 62%, #38B2FF 84%, #086BFF 100%)",
              }}
            >
              {/* Animated Flowing Silk-Smoke Waves & Subtle Ambient Accents */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <div className="home-bg-glow absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(8,107,255,0.38),transparent_70%)] blur-2xl" />
                <div className="home-bg-glow absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.28),transparent_70%)] blur-2xl [animation-delay:-6s]" />

                <svg
                  viewBox="0 0 960 240"
                  preserveAspectRatio="none"
                  className="home-smoke-drift absolute inset-0 h-full w-full opacity-95"
                >
                  <defs>
                    <linearGradient id="profileSmokeRibbonA" x1="0%" y1="50%" x2="100%" y2="50%">
                      <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.06" />
                      <stop offset="42%" stopColor="#7DD3FC" stopOpacity="0.34" />
                      <stop offset="72%" stopColor="#FFFFFF" stopOpacity="0.68" />
                      <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.32" />
                    </linearGradient>
                    <linearGradient id="profileSmokeVeil" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.16" />
                      <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#086BFF" stopOpacity="0.42" />
                    </linearGradient>
                    <filter id="profileSmokeBlur" x="-10%" y="-15%" width="120%" height="130%">
                      <feGaussianBlur stdDeviation="10" />
                    </filter>
                  </defs>
                  <path
                    d="M-30,215 C180,170 360,225 560,165 C730,115 845,165 990,85 L990,250 L-30,250 Z"
                    fill="url(#profileSmokeVeil)"
                    filter="url(#profileSmokeBlur)"
                  />
                  <path
                    d="M120,220 C310,165 480,220 660,155 C795,105 885,120 990,45"
                    fill="none"
                    stroke="url(#profileSmokeRibbonA)"
                    strokeWidth="14"
                    strokeLinecap="round"
                    filter="url(#profileSmokeBlur)"
                  />
                  <path
                    d="M180,225 C365,180 515,215 685,160 C815,118 895,125 990,65"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity="0.62"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Crisp 4-point luminous sparkles in the Sky/Electric zone */}
                <svg
                  viewBox="0 0 24 24"
                  className="home-sparkle absolute right-[34%] top-[16%] hidden h-4 w-4 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.95)] sm:block"
                  fill="currentColor"
                >
                  <path d="M12 0L14.3 9.7L24 12L14.3 14.3L12 24L9.7 14.3L0 12L9.7 9.7Z" />
                </svg>
                <svg
                  viewBox="0 0 24 24"
                  className="home-sparkle absolute right-[4%] top-[22%] hidden h-3.5 w-3.5 text-sky-100 drop-shadow-[0_0_8px_rgba(255,255,255,0.9)] [animation-delay:-1.8s] sm:block"
                  fill="currentColor"
                >
                  <path d="M12 0L14.3 9.7L24 12L14.3 14.3L12 24L9.7 14.3L0 12L9.7 9.7Z" />
                </svg>
              </div>

              {/* Left Content Zone — Clean Pill | Role, 2-Line Headline & Tight Subtitle */}
              <div className="relative z-10 min-w-0 pb-3 sm:pb-6">
                <div className="inline-flex items-center gap-2.5 rounded-full border border-sky-200/90 bg-white/85 p-1 pr-4 shadow-[0_4px_14px_rgba(8,107,255,0.08)] backdrop-blur-md">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#E0F2FE] to-[#DBEAFE] px-3 py-1 text-xs font-extrabold text-[#086BFF]">
                    <BannerRoleIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Account Center</span>
                  </span>
                  <span aria-hidden="true" className="h-3.5 w-px bg-[#93C5FD]" />
                  <span className="text-xs font-extrabold tracking-wide text-[#086BFF]">
                    {bannerMeta.roleLabel}
                  </span>
                </div>

                <h1 className="mt-3 text-[1.45rem] font-extrabold leading-[1.18] tracking-[-0.025em] text-[#072B61] sm:text-[1.8rem] lg:text-[2rem]">
                  <span className="block">Halo, Selamat Datang di</span>
                  <span className="block">
                    <span className="bg-gradient-to-r from-[#086BFF] via-[#0B84FF] to-[#0EA5E9] bg-clip-text text-transparent">
                      Account Center
                    </span>
                    <span className="text-[#072B61]">!</span>
                  </span>
                </h1>

                <p className="mt-2 max-w-[33rem] text-[13.5px] font-medium leading-[1.6] text-[#35527A] sm:text-[14.5px]">
                  {bannerMeta.tagline}
                </p>
              </div>

              {/* Right Visual Zone — Role-Specific Uncropped 3D Avatar Flush at Bottom */}
              <div className="relative z-10 mx-auto h-[176px] w-full max-w-[270px] self-end sm:h-[206px] sm:max-w-none">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 bottom-0 top-3 rounded-full bg-[radial-gradient(circle_at_54%_60%,rgba(255,255,255,0.52),rgba(186,230,253,0.22)_48%,transparent_72%)] blur-xl"
                />
                <Image
                  src={bannerMeta.avatar}
                  alt={bannerMeta.avatarAlt}
                  fill
                  sizes="(max-width: 640px) 270px, 320px"
                  className="object-contain object-bottom drop-shadow-[0_10px_20px_rgba(4,24,68,0.24)]"
                  priority
                />
              </div>
            </div>
          </section>

          {/* TAB 1: PROFIL SAYA */}
          {activeTab === "profil" && (
            <AccountProfileTab
              isAdmin={isAdmin}
              savedProfile={savedProfile}
              avatarUrl={avatarUrl}
              displayInitials={displayInitials}
              fullName={fullName}
              headline={headline}
              bio={bio}
              portfolioUrl={portfolioUrl}
              instagramUrl={instagramUrl}
              linkedinUrl={linkedinUrl}
              githubUrl={githubUrl}
              tiktokUrl={tiktokUrl}
              savingProfile={savingProfile}
              uploadingAvatar={uploadingAvatar}
              profileFeedback={profileFeedback}
              onChangeFullName={setFullName}
              onChangeHeadline={setHeadline}
              onChangeBio={setBio}
              onChangePortfolioUrl={setPortfolioUrl}
              onChangeInstagramUrl={setInstagramUrl}
              onChangeLinkedinUrl={setLinkedinUrl}
              onChangeGithubUrl={setGithubUrl}
              onChangeTiktokUrl={setTiktokUrl}
              onTriggerAvatarUpload={() => fileInputRef.current?.click()}
              onSubmit={handleProfileSubmit}
              onReset={handleResetProfile}
            />
          )}

          {/* TAB 2: LANGGANAN */}
          {isLearner && activeTab === "langganan" && (
            <AccountSubscriptionTab
              activeSubscription={activeSubscription}
              subscriptionHistory={subscriptionHistory}
              isPremiumMember={isPremiumMember}
              remainingDays={remainingDays}
            />
          )}

          {/* TAB 3: RIWAYAT TRANSAKSI */}
          {isLearner && activeTab === "transaksi" && (
            <AccountTransactionsTab transactions={transactions} />
          )}

          {/* TAB 4: KEAMANAN AKUN */}
          {activeTab === "keamanan" && (
            <AccountSecurityTab
              currentPassword={currentPassword}
              newPassword={newPassword}
              confirmNewPassword={confirmNewPassword}
              savingPassword={savingPassword}
              passwordFeedback={passwordFeedback}
              loggingOutAll={loggingOutAll}
              loginHistory={loginHistory}
              onChangeCurrentPassword={setCurrentPassword}
              onChangeNewPassword={setNewPassword}
              onChangeConfirmNewPassword={setConfirmNewPassword}
              onSubmitPassword={handlePasswordSubmit}
              onLogoutAllDevices={handleLogoutAllDevices}
            />
          )}

          {/* TAB NOTIFIKASI */}
          {activeTab === "notifikasi" && (
            <AccountNotificationsTab
              isAdmin={isAdmin}
              isMentor={isMentor}
              notifPrefs={notifPrefs}
              savingNotif={savingNotif}
              notifFeedback={notifFeedback}
              onTogglePref={(key, checked) =>
                setNotifPrefs((prev) => ({ ...prev, [key]: checked }))
              }
              onSubmit={handleSaveNotifPrefs}
            />
          )}

          {/* TAB 5: REVIEW CV AI */}
          {isLearner && activeTab === "cv-review" && (
            <AccountCvReviewTab cvReviewStatus={initialData?.cvReviewStatus} />
          )}
        </div>
      </div>
    </main>
  );
}
