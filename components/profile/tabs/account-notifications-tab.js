"use client";

export default function AccountNotificationsTab({
  isAdmin,
  isMentor,
  notifPrefs,
  savingNotif,
  notifFeedback,
  onTogglePref,
  onSubmit,
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold text-public-navy">Pengaturan Notifikasi</h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Atur jenis notifikasi yang ingin kamu terima di BakatKita.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-4 rounded-3xl border border-sky-100 bg-white p-6 shadow-sm"
      >
        {[
          {
            key: "inAppAnnouncements",
            title: "Pengumuman & Informasi Platform",
            desc: "Notifikasi pembaruan layanan, pengumuman resmi, dan informasi sistem.",
          },
          {
            key: "learningUpdates",
            title: isAdmin
              ? "Aktivitas Operasional Platform"
              : isMentor
                ? "Aktivitas Mentoring & Kelas"
                : "Progres Belajar & Sertifikat",
            desc: isAdmin
              ? "Pemberitahuan terkait transaksi, moderasi, dan aktivitas pengguna."
              : isMentor
                ? "Pemberitahuan terkait peserta dan aktivitas bimbingan."
                : "Pembaruan materi, status langganan, dan penerbitan sertifikat.",
          },
          {
            key: "securityAlerts",
            title: "Peringatan Keamanan Akun",
            desc: "Pemberitahuan perubahan password dan aktivitas login akun.",
          },
        ].map((opt) => (
          <label
            key={opt.key}
            className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
          >
            <div>
              <p className="text-sm font-bold text-public-navy">{opt.title}</p>
              <p className="mt-0.5 text-xs text-slate-500">{opt.desc}</p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(notifPrefs[opt.key])}
              onChange={(e) => onTogglePref(opt.key, e.target.checked)}
              className="h-5 w-5 accent-[#105fbe]"
            />
          </label>
        ))}

        {notifFeedback.message ? (
          <p
            role="status"
            className={`rounded-xl px-4 py-2.5 text-xs font-semibold ${
              notifFeedback.type === "error"
                ? "border border-rose-200 bg-rose-50 text-rose-700"
                : "border border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            {notifFeedback.message}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={savingNotif}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] disabled:opacity-60"
        >
          {savingNotif ? "Menyimpan..." : "Simpan Pengaturan Notifikasi"}
        </button>
      </form>
    </section>
  );
}
