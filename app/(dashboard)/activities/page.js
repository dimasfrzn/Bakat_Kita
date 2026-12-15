import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { listUserActivities } from "@/lib/activity/log-activity";
import ActivityHistoryView from "@/components/dashboard/activity-history-view";

export const instant = false;

export default async function ActivitiesPage({ searchParams }) {
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/activities", await searchParams));

  if (auth.user.role !== "USER") {
    return (
      <main className="bk-page">
        <div className="bk-container py-12">
          <section className="bk-surface p-8">
            <h1 className="text-2xl font-bold text-ink">Riwayat aktivitas</h1>
            <p className="mt-3 text-body">
              Halaman ini hanya tersedia untuk akun peserta.
            </p>
          </section>
        </div>
      </main>
    );
  }

  const initialData = await listUserActivities(auth.user.userId, {
    page: 1,
    pageSize: 15,
  });

  return <ActivityHistoryView initialData={initialData} />;
}
