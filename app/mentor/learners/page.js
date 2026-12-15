import { requireMentor } from "@/lib/auth/require-mentor";
import { listMentorLearners } from "@/lib/mentor/mentor-service";
import MentorLearnersView from "@/components/mentor/mentor-learners-view";

export const instant = false;

export default async function MentorLearnersPage() {
  const auth = await requireMentor();
  if (!auth.user) return null;

  const items = await listMentorLearners({ mentorId: auth.user.userId });
  return <MentorLearnersView initialItems={items} />;
}
