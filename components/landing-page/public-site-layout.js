import { Suspense } from "react";
import { requireUser } from "@/lib/auth/require-user";
import { query } from "@/lib/db/query";
import LandingHeader from "@/components/landing-page/landing-header";
import PublicFooter from "@/components/landing-page/public-footer";

async function HeaderWithSession() {
  let currentUser = null;
  try {
    const auth = await requireUser();
    if (auth?.user?.userId) {
      const rows = await query(
        `SELECT u.email, pr.full_name, pr.avatar_file_id
         FROM users u
         LEFT JOIN profiles pr ON pr.user_id = u.id
         WHERE u.id = ?
         LIMIT 1`,
        [auth.user.userId]
      );
      const row = rows[0];
      if (row) {
        currentUser = {
          id: auth.user.userId,
          role: auth.user.role,
          name: row.full_name?.trim() || "Peserta",
          email: row.email || "",
          avatarUrl: row.avatar_file_id
            ? `/api/profile/avatar/${encodeURIComponent(String(row.avatar_file_id))}`
            : null,
        };
      }
    }
  } catch {
    currentUser = null;
  }

  return <LandingHeader currentUser={currentUser} />;
}

export default function PublicSiteLayout({ children, showFooter = true }) {
  return (
    <div className="public-site">
      <Suspense fallback={<div className="h-[77px] border-b border-slate-200 bg-white" />}>
        <HeaderWithSession />
      </Suspense>
      {children}
      {showFooter && <PublicFooter />}
    </div>
  );
}
