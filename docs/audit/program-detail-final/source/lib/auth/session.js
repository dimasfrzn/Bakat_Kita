import { getSessionUserById } from "@/lib/auth/user";
import "server-only";

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "bakatkita_session";
const SESSION_DURATION = 60 * 60 * 24 * 7;

function getSecretKey() {
  const secret = process.env.AUTH_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET belum dikonfigurasi dengan benar.");
  }

  return new TextEncoder().encode(secret);
}

export async function createSession(user) {
  if (!user?.id || !user?.role) {
    throw new Error("Identitas pengguna tidak valid.");
  }

  const expiresAt = new Date(
    Date.now() + SESSION_DURATION * 1000
  );

  const token = await new SignJWT({
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getSecretKey());

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
    maxAge: SESSION_DURATION,
  });
}


export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      algorithms: ["HS256"],
    });

    if (
      !payload.sub ||
      !["USER", "MENTOR", "ADMIN"].includes(payload.role)
    ) {
      return null;
    }

    const user = await getSessionUserById(payload.sub);

    if (!user || user.role !== payload.role) {
      return null;
    }

    return {
      userId: String(user.id),
      email: user.email,
      role: user.role,
    };
  } catch (error) {
    if (error?.code !== "ERR_INVALID_ARG_TYPE") {
      console.error("Session verification failed:", error.message);
    }

    return null;
  }
}

export async function deleteSession() {
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
    maxAge: 0,
  });
}
