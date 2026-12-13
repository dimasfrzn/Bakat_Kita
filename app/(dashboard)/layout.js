import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { query } from "@/lib/db/query";
import ParticipantShell from "@/components/dashboard/participant-shell";

export const instant = false;

export default async function ParticipantLayout({ children }) {
  const auth = await requireUser();
  if (auth.user && auth.user.role !== "USER") redirect(auth.user.role === "ADMIN" ? "/admin" : "/mentor");

  let participantName = "Peserta";
  if (auth.user) {
    try {
      const profiles = await query("SELECT full_name FROM profiles WHERE user_id = ? LIMIT 1", [auth.user.userId]);
      if (profiles[0]?.full_name?.trim()) participantName = profiles[0].full_name.trim();
    } catch (error) {
      console.error("Failed to load participant display name:", error.message);
    }
  }

  return <ParticipantShell participantName={participantName}>{children}</ParticipantShell>;
}
