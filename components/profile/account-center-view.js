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

const ROLE_TAGLINE = {
  ADMIN: "Kelola informasi profil dan keamanan akun administrator BakatKita.",
  MENTOR: "Kelola informasi profil, aktivitas mentoring, dan pengaturan akunmu di BakatKita.",
  USER: "Kelola informasi akun, perjalanan belajar, langganan, dan persiapan kariermu di BakatKita.",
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

  return (
    <main className="min-h-[calc(100vh-77px)] bg-[#f4f8ff] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[270px_minmax(0,1fr)] lg:items-start">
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
          {/* HERO BANNER ACCOUNT CENTER */}
          <section className="grid min-w-0 items-center gap-4 overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-r from-[#eef5ff] via-[#e7f1ff] to-[#dceaff] px-6 pt-6 sm:grid-cols-[minmax(0,1.25fr)_minmax(200px,0.75fr)] sm:px-8">
            <div className="pb-6">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-[2rem]">
                Account Center
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                {ROLE_TAGLINE[role] || ROLE_TAGLINE.USER}
              </p>
            </div>
            <div className="relative mx-auto h-[160px] w-full max-w-[280px] self-end sm:h-[180px] sm:max-w-none">
              <Image
                src="/images/hero-landing-page/hero-dashboard.png"
                alt="Ilustrasi Account Center BakatKita"
                fill
                sizes="(max-width: 640px) 100vw, 320px"
                className="object-contain object-bottom"
                priority
              />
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
