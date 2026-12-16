"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, LoaderCircle, Play } from "lucide-react";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { isFreeProgramPrice, isPaidProgramPrice } from "@/lib/programs/format-price";
import { findProgramEnrollment, validateProgramEnrollmentPost } from "@/lib/programs/enrollment-contract";

export default function ProgramEnrollmentAction({
  programId,
  programSlug,
  learningHref = "/learning",
  completedCount = 0,
  showInlineStatusBadge = true,
  darkSurface = false,
  priceIdr,
  currency,
  isAuthenticated,
  isRoleAllowed,
  onOpenCheckout,
  refreshTrigger = 0,
}) {
  const router = useRouter();
  const [statusData, setStatusData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const isFree = isFreeProgramPrice(priceIdr, currency);
  const isPaid = isPaidProgramPrice(priceIdr, currency);
  const checkoutHref = `/checkout/${encodeURIComponent(programSlug)}`;
  const loginHref = buildLoginRedirect(
    isPaid
      ? `/program-belajar/${encodeURIComponent(programSlug)}?checkout=1`
      : `/program-belajar/${encodeURIComponent(programSlug)}#enrollment-action`
  );
  const requestKey = `${programId}:${isAuthenticated}:${isRoleAllowed}:${refreshKey}:${refreshTrigger}`;
  const status =
    statusData?.key === requestKey
      ? statusData.status
      : isAuthenticated && isRoleAllowed
        ? "checking"
        : "ready";
  const enrollment = statusData?.key === requestKey ? statusData.enrollment : null;
  const error = statusData?.key === requestKey ? statusData.error : "";

  useEffect(() => {
    if (!isAuthenticated || !isRoleAllowed) {
      return undefined;
    }

    const controller = new AbortController();
    fetch("/api/enrollments?type=PROGRAM", {
      cache: "no-store",
      credentials: "same-origin",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (response.status === 401) {
          router.replace(loginHref);
          return null;
        }
        if (!response.ok || !payload?.success || !Array.isArray(payload.data)) {
          throw new Error(payload?.message || "Status enrollment belum dapat dimuat.");
        }
        const previous = findProgramEnrollment(payload.data, programId);
        setStatusData({ key: requestKey, status: "ready", enrollment: previous || null, error: "" });
        return null;
      })
      .catch((requestError) => {
        if (requestError.name === "AbortError") return;
        setStatusData({
          key: requestKey,
          status: "error",
          enrollment: null,
          error:
            requestError instanceof Error
              ? requestError.message
              : "Status enrollment belum dapat dimuat.",
        });
      });

    return () => controller.abort();
  }, [isAuthenticated, isRoleAllowed, loginHref, programId, refreshKey, requestKey, router]);

  async function handleEnroll() {
    if (submitting || status !== "ready" || !isFree) return;
    setSubmitting(true);
    try {
      const response = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ type: "PROGRAM", programId }),
      });
      const payload = await response.json().catch(() => null);
      if (response.status === 401) {
        router.push(loginHref);
        return;
      }
      if (!response.ok || !payload?.success) {
        throw new Error(payload?.message || "Enrollment belum dapat diproses.");
      }

      const created = validateProgramEnrollmentPost(payload, programId);
      const statusResponse = await fetch("/api/enrollments?type=PROGRAM", {
        cache: "no-store",
        credentials: "same-origin",
      });
      const statusPayload = await statusResponse.json().catch(() => null);
      if (statusResponse.status === 401) {
        router.push(loginHref);
        return;
      }
      if (!statusResponse.ok || statusPayload?.success !== true) {
        throw new Error(statusPayload?.message || "Status enrollment belum dapat diverifikasi.");
      }

      const confirmedEnrollment = findProgramEnrollment(statusPayload.data, programId);
      if (
        !confirmedEnrollment ||
        confirmedEnrollment.status !== "ACTIVE" ||
        confirmedEnrollment.enrollmentId !== created.enrollmentId
      ) {
        throw new Error("Status enrollment belum dapat diverifikasi.");
      }

      setStatusData({
        key: requestKey,
        status: "ready",
        enrollment: confirmedEnrollment,
        error: "",
      });
      router.refresh();
    } catch (requestError) {
      setStatusData({
        key: requestKey,
        status: "ready",
        enrollment,
        error:
          requestError instanceof Error
            ? requestError.message
            : "Enrollment belum dapat diproses.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="enrollment-action" className="mt-6 scroll-mt-28" aria-label="Enrollment Program">
      {!isAuthenticated && (
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={loginHref}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
          >
            Daftar Sekarang
          </Link>
          <p className={`text-xs leading-5 ${darkSurface ? "text-slate-100/90" : "text-slate-600"}`}>
            Masuk terlebih dahulu untuk melanjutkan ke metode pembayaran.
          </p>
        </div>
      )}

      {isAuthenticated && !isRoleAllowed && (
        <p role="status" className="rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-700">
          Enrollment program hanya tersedia untuk akun peserta.
        </p>
      )}

      {isAuthenticated && isRoleAllowed && status === "checking" && (
        <p role="status" className={`inline-flex min-h-12 items-center gap-2 text-sm ${darkSurface ? "text-slate-100" : "text-slate-600"}`}>
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          Memeriksa status pendaftaran...
        </p>
      )}

      {isAuthenticated && isRoleAllowed && status === "error" && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p role="alert" className="text-sm leading-6 text-amber-950">
            {error}
          </p>
          <button
            type="button"
            onClick={() => setRefreshKey((key) => key + 1)}
            className="mt-3 min-h-10 rounded-lg border border-amber-300 px-3 text-sm font-semibold text-amber-950 hover:bg-amber-100"
          >
            Coba lagi
          </button>
        </div>
      )}

      {isAuthenticated && isRoleAllowed && status === "ready" && enrollment?.status === "ACTIVE" && (
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={learningHref}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-[0_8px_20px_rgba(16,95,190,.24)] transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            {Number(completedCount) > 0 ? "Lanjutkan Belajar" : "Mulai Belajar"}
          </Link>
          {showInlineStatusBadge && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Program Aktif
            </span>
          )}
        </div>
      )}

      {isAuthenticated && isRoleAllowed && status === "ready" && enrollment?.status === "COMPLETED" && (
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="#progress-sertifikat"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-700 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            Lihat Progres &amp; Sertifikat
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            Program Selesai 100%
          </span>
        </div>
      )}

      {isAuthenticated && isRoleAllowed && status === "ready" && enrollment?.status === "ARCHIVED" && (
        <p role="status" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700">
          Enrollment sebelumnya diarsipkan.
        </p>
      )}

      {isAuthenticated && isRoleAllowed && status === "ready" && !enrollment && isFree && (
        <button
          type="button"
          onClick={handleEnroll}
          disabled={submitting}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {submitting ? "Memproses pendaftaran..." : "Daftar Sekarang"}
        </button>
      )}

      {isAuthenticated && isRoleAllowed && status === "ready" && !enrollment && isPaid && (
        <div className="flex flex-wrap items-center gap-3">
          {onOpenCheckout ? (
            <button
              type="button"
              onClick={onOpenCheckout}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
            >
              Daftar Sekarang
            </button>
          ) : (
            <Link
              href={checkoutHref}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
            >
              Daftar Sekarang
            </Link>
          )}
          <span className={`text-xs ${darkSurface ? "text-slate-100/90" : "text-slate-600"}`}>
            Pembayaran mendukung Virtual Account &amp; E-Wallet.
          </span>
        </div>
      )}

      {isAuthenticated && isRoleAllowed && status === "ready" && !enrollment && priceIdr === null && (
        <p className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
          Harga belum ditentukan. Pendaftaran dinonaktifkan.
        </p>
      )}

      {error && status === "ready" && (
        <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm leading-6 text-rose-900">
          {error}
        </p>
      )}
    </section>
  );
}
