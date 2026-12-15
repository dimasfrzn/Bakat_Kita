import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { query } from "@/lib/db/query";
import { getParticipantDashboardOverview } from "@/lib/dashboard/dashboard-service";
import DashboardView from "@/components/dashboard/dashboard-view";

export const instant = false;

export default async function DashboardPage({ searchParams }) {
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/dashboard", await searchParams));

  if (auth.user.role !== "USER") {
    return (
      <main className="bk-page">
        <div className="bk-container py-12">
          <section className="bk-surface p-8">
            <h1 className="text-2xl font-bold text-ink">Dashboard peserta</h1>
            <p className="mt-3 text-body">Dashboard ini hanya tersedia untuk akun peserta.</p>
          </section>
        </div>
      </main>
    );
  }

  let participantName = "Peserta";
  try {
    const profiles = await query(
      "SELECT full_name FROM profiles WHERE user_id = ? LIMIT 1",
      [auth.user.userId]
    );
    if (profiles[0]?.full_name?.trim()) participantName = profiles[0].full_name.trim();
  } catch (error) {
    console.error("Failed to load participant display name:", error.message);
  }

  const initialOverview = await getParticipantDashboardOverview(auth.user.userId);

  return (
    <DashboardView
      participantName={participantName}
      userId={auth.user.userId}
      initialOverview={initialOverview}
    />
  );
}
