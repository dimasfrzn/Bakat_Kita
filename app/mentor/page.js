import { requireMentor } from "@/lib/auth/require-mentor";
import { getMentorOverview } from "@/lib/mentor/mentor-service";
import MentorOverviewView from "@/components/mentor/mentor-overview-view";

export const instant = false;

export default async function MentorPage() {
  const auth = await requireMentor();
  if (!auth.user) return null;

  const data = await getMentorOverview(auth.user.userId);
  return <MentorOverviewView initialData={data} />;
}
