import { requireMentor } from "@/lib/auth/require-mentor";
import { listMentorSubmissions } from "@/lib/program-submissions/submission-service";
import MentorProgramSubmissionsView from "@/components/mentor/mentor-program-submissions-view";

export const instant = false;

export default async function MentorProgramSubmissionsPage() {
  const auth = await requireMentor();
  if (!auth.user) return null;

  const initialSubmissions = await listMentorSubmissions(auth.user.userId);
  return <MentorProgramSubmissionsView initialSubmissions={initialSubmissions} />;
}
