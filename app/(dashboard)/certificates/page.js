import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";

export const instant = false;

export default async function CertificatesPage({ searchParams }) {
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/achievements", await searchParams));
  if (auth.user.role !== "USER") redirect(auth.user.role === "ADMIN" ? "/admin" : "/mentor");

  redirect("/achievements");
}
