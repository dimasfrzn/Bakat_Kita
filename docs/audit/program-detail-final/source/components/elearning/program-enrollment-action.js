"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { isFreeProgramPrice, isPaidProgramPrice } from "@/lib/programs/format-price";
import { findProgramEnrollment, validateProgramEnrollmentPost } from "@/lib/programs/enrollment-contract";

export default function ProgramEnrollmentAction({ programId, programSlug, priceIdr, currency, isAuthenticated, isRoleAllowed }) {
  const router = useRouter();
  const [statusData, setStatusData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const isFree = isFreeProgramPrice(priceIdr, currency);
  const isPaid = isPaidProgramPrice(priceIdr, currency);
  const loginHref = buildLoginRedirect(`/program-belajar/${encodeURIComponent(programSlug)}#enrollment-action`);
  const requestKey = `${programId}:${isAuthenticated}:${isRoleAllowed}:${refreshKey}`;
  const status = statusData?.key === requestKey ? statusData.status : (isAuthenticated && isRoleAllowed ? "checking" : "ready");
  const enrollment = statusData?.key === requestKey ? statusData.enrollment : null;
  const error = statusData?.key === requestKey ? statusData.error : "";

  useEffect(() => {
    if (!isAuthenticated || !isRoleAllowed) {
      return undefined;
    }

    const controller = new AbortController();
    fetch("/api/enrollments?type=PROGRAM", { cache: "no-store", credentials: "same-origin", signal: controller.signal })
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
          error: requestError instanceof Error ? requestError.message : "Status enrollment belum dapat dimuat.",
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
        error: requestError instanceof Error ? requestError.message : "Enrollment belum dapat diproses.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return <section id="enrollment-action" className="mt-7 scroll-mt-28" aria-label="Enrollment Program">
    {!isAuthenticated && <><Link href={loginHref} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal">Masuk untuk mendaftar</Link><p className="mt-2 text-xs leading-5 text-slate-600">Setelah login, Anda akan kembali ke detail program ini.</p></>}
    {isAuthenticated && !isRoleAllowed && <p role="status" className="rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-700">Enrollment program tersedia untuk akun peserta.</p>}
    {isAuthenticated && isRoleAllowed && status === "checking" && <p role="status" className="inline-flex min-h-12 items-center gap-2 text-sm text-slate-600"><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />Memeriksa status enrollment...</p>}
    {isAuthenticated && isRoleAllowed && status === "error" && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4"><p role="alert" className="text-sm leading-6 text-amber-950">{error}</p><button type="button" onClick={() => setRefreshKey((key) => key + 1)} className="mt-3 min-h-10 rounded-lg border border-amber-300 px-3 text-sm font-semibold text-amber-950 hover:bg-amber-100">Coba lagi</button></div>}
    {isAuthenticated && isRoleAllowed && status === "ready" && enrollment?.status === "ACTIVE" && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold leading-6 text-emerald-950">Anda sudah terdaftar pada program ini. Progress dan akses belajar ditampilkan pada bagian status di halaman ini.</p>}
    {isAuthenticated && isRoleAllowed && status === "ready" && enrollment?.status === "COMPLETED" && <p role="status" className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-slate-800">Program ini tercatat selesai. Pendaftaran ulang belum tersedia karena aturan attempt baru belum ditetapkan.</p>}
    {isAuthenticated && isRoleAllowed && status === "ready" && enrollment?.status === "ARCHIVED" && <p role="status" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700">Enrollment sebelumnya diarsipkan. Pendaftaran ulang belum tersedia karena aturan untuk enrollment arsip belum ditetapkan.</p>}
    {isAuthenticated && isRoleAllowed && status === "ready" && !enrollment && isFree && <button type="button" onClick={handleEnroll} disabled={submitting} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal disabled:cursor-not-allowed disabled:opacity-60">{submitting && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}{submitting ? "Memproses enrollment..." : "Daftar gratis"}</button>}
    {isAuthenticated && isRoleAllowed && status === "ready" && !enrollment && isPaid && <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">Program ini memerlukan pembayaran. Pembayaran belum dapat dimulai karena integrasi provider belum tersedia.</p>}
    {isAuthenticated && isRoleAllowed && status === "ready" && !enrollment && priceIdr === null && <p className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">Harga belum ditentukan. Enrollment dan pembayaran dinonaktifkan.</p>}
    {isAuthenticated && isRoleAllowed && status === "ready" && !enrollment && !isFree && !isPaid && priceIdr !== null && <p className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">Enrollment dinonaktifkan karena mata uang atau harga belum dapat dipastikan.</p>}
    {error && status === "ready" && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm leading-6 text-rose-900">{error}</p>}
  </section>;
}
