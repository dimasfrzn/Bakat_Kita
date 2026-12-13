import "server-only";

import bcrypt from "bcryptjs";
import { getLoginUserByEmail } from "@/lib/auth/user";

export async function verifyLoginCredentials(email, password, onStage) {
  onStage?.("user_lookup");
  const user = await getLoginUserByEmail(email);
  if (!user?.password_hash) return null;

  onStage?.("password_compare");
  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  return passwordMatches ? user : null;
}
