import "server-only";

import { requireUser } from "@/lib/auth/require-user";

export async function requireMentor() {
  const auth = await requireUser();
  if (!auth.user) return auth;

  if (auth.user.role !== "MENTOR") {
    return {
      user: null,
      error: {
        success: false,
        message: "Akses ditolak. Hanya Mentor yang dapat mengakses fitur ini.",
      },
      status: 403,
    };
  }

  return auth;
}
