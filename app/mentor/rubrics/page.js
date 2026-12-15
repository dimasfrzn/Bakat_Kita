import { requireMentor } from "@/lib/auth/require-mentor";
import { listMentorRubricsWorkspace } from "@/lib/mentor/mentor-service";
import MentorRubricsView from "@/components/mentor/mentor-rubrics-view";

export const instant = false;

export default async function MentorRubricsPage() {
  const auth = await requireMentor();
  if (!auth.user) return null;

  const items = await listMentorRubricsWorkspace(auth.user.userId);
  return <MentorRubricsView initialItems={items} />;
}
