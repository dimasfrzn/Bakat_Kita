import ParticipantShell from "@/components/dashboard/participant-shell";
import { getSession } from "@/lib/auth/session";
import { query } from "@/lib/db/query";

export default async function OptionalParticipantShell({ children }) {
  const session = await getSession();
  if (!session || session.role !== "USER") return children;

  let participantName = "Peserta";
  try {
    const profiles = await query("SELECT full_name FROM profiles WHERE user_id = ? LIMIT 1", [session.userId]);
    if (profiles[0]?.full_name?.trim()) participantName = profiles[0].full_name.trim();
  } catch (error) {
    console.error("Failed to load participant display name:", error.message);
  }

  return <ParticipantShell participantName={participantName}>{children}</ParticipantShell>;
}
