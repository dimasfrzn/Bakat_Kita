"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";

function formatNotifTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function NotificationBell({ isAuthenticated = true }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [marking, setMarking] = useState(false);
  const containerRef = useRef(null);

  async function loadNotifications() {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await fetch("/api/notifications", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setItems(json.data.items || []);
        setUnreadCount(Number(json.data.unreadCount ?? 0));
      }
    } catch {
      // ignore transient network errors
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let active = true;
    fetch("/api/notifications", {
      credentials: "same-origin",
      cache: "no-store",
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active || !ok || !json?.success || !json?.data) return;
        setItems(json.data.items || []);
        setUnreadCount(Number(json.data.unreadCount ?? 0));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!open) return undefined;
    function handleOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    function handleEsc(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  async function handleToggle() {
    const next = !open;
    setOpen(next);
    if (next && isAuthenticated) {
      await loadNotifications();
    }
  }

  async function handleMarkRead(notificationId = null, linkUrl = null) {
    if (marking || !isAuthenticated) return;
    setMarking(true);
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ notificationId }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && json.data) {
        setItems(json.data.items || []);
        setUnreadCount(Number(json.data.unreadCount ?? 0));
      }
    } catch {
      // Ignore transient network errors when marking read
    } finally {
      setMarking(false);
      if (linkUrl) {
        setOpen(false);
        router.push(linkUrl);
      }
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-label="Notifikasi"
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-sky-200 hover:bg-sky-50 hover:text-[#105fbe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-extrabold text-white ring-2 ring-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Pusat Notifikasi"
          className="absolute right-0 z-50 mt-2.5 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_14px_34px_rgba(16,43,85,0.14)] sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <p className="text-sm font-extrabold text-public-navy">Notifikasi</p>
              <p className="text-[11px] text-slate-500">
                {unreadCount > 0 ? `${unreadCount} belum dibaca` : "Semua sudah dibaca"}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                disabled={marking}
                onClick={() => handleMarkRead(null, null)}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-[#105fbe] hover:bg-sky-100 disabled:opacity-50"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Tandai dibaca
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading && items.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-slate-500">Memuat notifikasi...</p>
            ) : items.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <Bell className="mx-auto h-7 w-7 text-slate-300" aria-hidden="true" />
                <p className="mt-2 text-xs font-bold text-slate-700">Belum ada notifikasi</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Pengumuman dan pembaruan akun Anda akan muncul di sini.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleMarkRead(item.id, item.linkUrl)}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-sky-50/50 ${
                        !item.isRead ? "bg-sky-50/40" : ""
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          !item.isRead ? "bg-[#105fbe]" : "bg-transparent"
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-public-navy">{item.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-slate-600">
                          {item.body}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          {formatNotifTime(item.createdAt)}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
