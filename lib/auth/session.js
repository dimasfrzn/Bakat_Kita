import { getSessionUserById } from "@/lib/auth/user";
import { isTokenRevokedByCutoff } from "@/lib/auth/session-cutoff";
import { query } from "@/lib/db/query";
import pool from "@/lib/db/connection";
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

  const issuedAtMs = Date.now();
  const expiresAt = new Date(
    issuedAtMs + SESSION_DURATION * 1000
  );

  const token = await new SignJWT({
    role: user.role,
    iatMs: issuedAtMs,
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

    const cutoffRows = await query(
      `SELECT setting_value FROM system_settings WHERE setting_key = ? LIMIT 1`,
      [`auth.session_cutoff.${Number(user.id)}`]
    );
    if (isTokenRevokedByCutoff(payload, cutoffRows[0]?.setting_value)) {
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

export async function invalidateAllUserSessions(userId) {
  const uid = Number(userId);
  if (!Number.isSafeInteger(uid) || uid < 1) return false;
  const cutoffMs = Date.now();
  await pool.execute(
    `INSERT INTO system_settings (setting_key, setting_value, description, updated_by)
     VALUES (?, ?, 'Cutoff epoch logout semua perangkat', ?)
     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_by = VALUES(updated_by)`,
    [`auth.session_cutoff.${uid}`, String(cutoffMs), uid]
  );
  await deleteSession().catch(() => {});
  return true;
}
