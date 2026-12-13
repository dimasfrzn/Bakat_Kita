"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoaderCircle } from "lucide-react";

export default function FreeCourseEnrollmentAction({ pathId, pathSlug, courseSlug }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  async function joinProgram() {
    setLoading(true);
    setError("");
    setNeedsLogin(false);
    try {
      const response = await fetch("/api/enrollments", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ careerPathId: pathId }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.success) {
        if (response.status === 401) setNeedsLogin(true);
        throw new Error(payload?.message || "Enrollment belum dapat dibuat.");
      }
      router.push("/learning");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Enrollment belum dapat dibuat.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <Link href={`/skill-assessment?path=${encodeURIComponent(pathSlug)}`} className="bk-button-secondary">
          Buka Skill Assessment
        </Link>
        <button type="button" onClick={joinProgram} disabled={loading} className="bk-button-primary disabled:cursor-wait disabled:opacity-70">
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {loading ? "Memeriksa akses..." : "Gabung gratis"}
        </button>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted">
        Tidak ada pembayaran. Enrollment tetap mengikuti syarat Career Path yang berlaku: assessment lengkap dan kelas published.
      </p>
      {error && (
        <div role="alert" className="bk-alert-info mt-3 p-3 text-sm">
          <p>{error}</p>
          {needsLogin && <Link href={`/login?next=${encodeURIComponent(`/program-belajar/${courseSlug}`)}`} className="mt-2 inline-block font-semibold underline">Masuk untuk melanjutkan</Link>}
        </div>
      )}
    </div>
  );
}
