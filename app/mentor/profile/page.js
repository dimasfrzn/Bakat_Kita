import { requireMentor } from "@/lib/auth/require-mentor";
import { getMentorProfileData } from "@/lib/mentor/mentor-service";
import MentorProfileView from "@/components/mentor/mentor-profile-view";

export const instant = false;

export default async function MentorProfilePage() {
  const auth = await requireMentor();
  if (!auth.user) return null;

  const profile = await getMentorProfileData(auth.user.userId);
  return <MentorProfileView initialProfile={profile} />;
}
