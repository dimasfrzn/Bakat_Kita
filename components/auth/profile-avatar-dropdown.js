"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function getUserInitials(name, fallback = "P") {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function ProfileAvatarDropdown({
  name = "Peserta",
  email = "",
  role = "USER",
  avatarUrl = null,
  redirectAfterLogout = null,
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);
  const containerRef = useRef(null);

  const primaryHref =
    role === "ADMIN" ? "/admin" : role === "MENTOR" ? "/mentor" : "/dashboard";
  const primaryLabel =
    role === "ADMIN" ? "Area Admin" : role === "MENTOR" ? "Area Mentor" : "My Learning";
  const initials = getUserInitials(name);

  useEffect(() => {
    if (!open) return undefined;

    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function handleLogout() {
    if (logoutPending) return;
    setLogoutPending(true);
    try {
      const response = await fetch("/api/auth/demo-logout", {
        method: "POST",
        credentials: "same-origin",
      });
      if (response.ok) {
        setOpen(false);
        if (redirectAfterLogout) {
          router.push(redirectAfterLogout);
        }
        router.refresh();
      }
    } finally {
      setLogoutPending(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Menu akun ${name}`}
        className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-sky-100 to-blue-100 text-sm font-bold text-[#005CE6] ring-1 ring-sky-200/80 transition hover:from-sky-200/80 hover:to-blue-200/80 hover:ring-2 hover:ring-[#0A98FF]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt={name} className="h-full w-full object-cover" />
        ) : (
          initials
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Menu akun"
          className="absolute right-0 z-50 mt-2.5 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_14px_34px_rgba(16,43,85,0.12)]"
        >
          <div className="px-4 py-3.5">
            <p className="truncate text-sm font-bold text-public-navy">{name}</p>
            {email && (
              <p className="mt-0.5 truncate text-xs text-slate-600">{email}</p>
            )}
          </div>

          <div className="border-t border-slate-100">
            <Link
              href={primaryHref}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block w-full px-4 py-3 text-left text-sm font-semibold text-public-navy transition hover:bg-sky-50 hover:text-[#105fbe]"
            >
              {primaryLabel}
            </Link>
            <Link
              href="/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block w-full border-t border-slate-100 px-4 py-3 text-left text-sm font-semibold text-public-navy transition hover:bg-sky-50 hover:text-[#105fbe]"
            >
              Profile
            </Link>
          </div>

          <div className="border-t border-slate-100">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              disabled={logoutPending}
              className="block w-full px-4 py-3 text-left text-sm font-semibold text-public-navy transition hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
            >
              {logoutPending ? "Keluar..." : "Logout"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
