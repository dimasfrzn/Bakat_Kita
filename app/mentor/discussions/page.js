import { redirect } from "next/navigation";
import { requireMentor } from "@/lib/auth/require-mentor";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { listMentorDiscussions } from "@/lib/programs/discussion-service";
import MentorDiscussionsView from "@/components/mentor/mentor-discussions-view";

export const instant = false;

export default async function MentorDiscussionsPage({ searchParams }) {
  const auth = await requireMentor();
  if (!auth.user) redirect(buildLoginRedirect("/mentor/discussions", await searchParams));

  const initialData = await listMentorDiscussions({ mentorUserId: auth.user.userId });
  return <MentorDiscussionsView initialData={initialData} />;
}
