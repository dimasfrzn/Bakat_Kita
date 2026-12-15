import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { getMentorProfileData } from "@/lib/mentor/mentor-service";
import MentorShell from "@/components/mentor/mentor-shell";

export const instant = false;

export default async function MentorLayout({ children }) {
  const auth = await requireUser();
  if (!auth.user) {
    redirect("/login?next=%2Fmentor");
  }
  if (auth.user.role !== "MENTOR") {
    redirect(auth.user.role === "ADMIN" ? "/admin" : "/dashboard");
  }

  const mentorProfile = await getMentorProfileData(auth.user.userId);
  return <MentorShell mentorProfile={mentorProfile}>{children}</MentorShell>;
}
