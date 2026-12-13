"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

export default function StartLearningDemo({ path }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function enroll() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/enrollments", { method: "POST", credentials: "same-origin", cache: "no-store", headers: { "content-type": "application/json" }, body: JSON.stringify({ careerPathId: path.id }) });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.success) throw new Error(payload?.message || "Enrollment belum dapat dibuat.");
      router.push("/learning");
    } catch (failure) { setError(failure.message); }
    finally { setLoading(false); }
  }

  return <div className="mt-8"><div className="flex flex-wrap gap-3"><Link href={`/skill-assessment?path=${encodeURIComponent(path.slug)}`} className="bk-button-secondary">Buka Skill Assessment</Link><button type="button" onClick={enroll} disabled={loading} className="bk-button-primary">{loading ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}{loading ? "Menyiapkan enrollment…" : "Mulai perjalanan belajar"}</button></div><p className="mt-3 max-w-xl text-xs leading-5 text-muted">Enrollment dan roadmap hanya dibuat setelah assessment seluruh skill selesai serta kelas tersedia.</p>{error && <p role="alert" className="mt-2 text-sm text-rose-700">{error}</p>}</div>;
}
