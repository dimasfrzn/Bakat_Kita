import { connection } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import CareerDiscoveryClient from "@/components/career-discovery/career-discovery-client";

export const instant = false;

export default async function CareerDiscoveryPage() {
  await connection();
  let isAuthenticated = false;
  try {
    const auth = await requireUser();
    isAuthenticated = Boolean(auth?.user?.userId);
  } catch {
    isAuthenticated = false;
  }

  return <CareerDiscoveryClient isAuthenticated={isAuthenticated} />;
}
