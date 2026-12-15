import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { query } from "@/lib/db/query";
import ParticipantShell from "@/components/dashboard/participant-shell";

export const instant = false;

export default async function ParticipantLayout({ children }) {
  const auth = await requireUser();
  if (auth.user && auth.user.role !== "USER") redirect(auth.user.role === "ADMIN" ? "/admin" : "/mentor");

  let participantName = "Peserta";
  let participantEmail = "";
  let participantAvatarUrl = null;
  if (auth.user) {
    try {
      const profiles = await query(
        `SELECT u.email, pr.full_name, pr.avatar_file_id
         FROM users u
         LEFT JOIN profiles pr ON pr.user_id = u.id
         WHERE u.id = ?
         LIMIT 1`,
        [auth.user.userId]
      );
      if (profiles[0]?.full_name?.trim()) participantName = profiles[0].full_name.trim();
      if (profiles[0]?.email?.trim()) participantEmail = profiles[0].email.trim();
      if (profiles[0]?.avatar_file_id) {
        participantAvatarUrl = `/api/profile/avatar/${encodeURIComponent(
          String(profiles[0].avatar_file_id)
        )}`;
      }
    } catch (error) {
      console.error("Failed to load participant display name:", error.message);
    }
  }

  return (
    <ParticipantShell
      participantName={participantName}
      participantEmail={participantEmail}
      participantAvatarUrl={participantAvatarUrl}
      isAuthenticated={Boolean(auth.user)}
    >
      {children}
    </ParticipantShell>
  );
}
