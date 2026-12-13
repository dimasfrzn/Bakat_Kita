
import "server-only";

import { query } from "@/lib/db/query";

export async function getActiveUserById(userId) {
  if (!userId || !/^\d+$/.test(String(userId))) {
    return null;
  }

  const users = await query(
    `SELECT
      id,
      email,
      role,
      status
    FROM users
    WHERE id = ?
      AND status = 'ACTIVE'
      AND deleted_at IS NULL
    LIMIT 1`,
    [String(userId)]
  );

  return users[0] ?? null;
}

export async function getSessionUserById(userId) {
  if (!userId || !/^\d+$/.test(String(userId))) {
    return null;
  }

  const users = await query(
    `SELECT
      id,
      email,
      role,
      status
    FROM users
    WHERE id = ?
      AND status IN ('ACTIVE', 'UNVERIFIED')
      AND deleted_at IS NULL
    LIMIT 1`,
    [String(userId)]
  );

  return users[0] ?? null;
}

export async function getActiveUserByEmail(email) {
  if (typeof email !== "string" || !email.trim()) {
    return null;
  }

  const users = await query(
    `SELECT
      id,
      email,
      role,
      status,
      password_hash
    FROM users
    WHERE email = ?
      AND status = 'ACTIVE'
      AND deleted_at IS NULL
    LIMIT 1`,
    [email.trim().toLowerCase()]
  );

  return users[0] ?? null;
}

export async function getLoginUserByEmail(email) {
  if (typeof email !== "string" || !email.trim()) {
    return null;
  }

  const users = await query(
    `SELECT
      id,
      email,
      role,
      status,
      password_hash
    FROM users
    WHERE email = ?
      AND status IN ('ACTIVE', 'UNVERIFIED')
      AND deleted_at IS NULL
    LIMIT 1`,
    [email.trim().toLowerCase()]
  );

  return users[0] ?? null;
}
