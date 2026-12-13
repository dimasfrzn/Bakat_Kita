
import "server-only";

import { getSession } from "@/lib/auth/session";

export async function requireUser() {
  const session = await getSession();

  if (!session) {
    return {
      user: null,
      error: {
        success: false,
        message: "Silakan login terlebih dahulu.",
      },
      status: 401,
    };
  }

  return {
    user: session,
    error: null,
    status: 200,
  };
}
