import { requireMentor } from "@/lib/auth/require-mentor";
import { listMentorReviewQueue } from "@/lib/mentor/mentor-service";
import MentorReviewsView from "@/components/mentor/mentor-reviews-view";

export const instant = false;

export default async function MentorReviewsPage() {
  const auth = await requireMentor();
  if (!auth.user) return null;

  const items = await listMentorReviewQueue({ mentorId: auth.user.userId, tab: "pool" });
  return <MentorReviewsView initialItems={items} />;
}
