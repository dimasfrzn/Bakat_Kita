"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BriefcaseBusiness,
  CheckCircle2,
  CircleHelp,
  Compass,
  LoaderCircle,
  RefreshCw,
  Sparkles,
  Target,
} from "lucide-react";

const DIMENSIONS = ["R", "I", "A", "S", "E", "C"];

const DIMENSION_INFO = {
  R: {
    name: "Realistic",
    color: "bg-emerald-500",
    text: "text-emerald-700",
    description: "Praktis, teknis, dan senang bekerja dengan benda nyata.",
  },
  I: {
    name: "Investigative",
    color: "bg-blue-500",
    text: "text-brand",
    description: "Analitis, kritis, dan senang memecahkan masalah.",
  },
  A: {
    name: "Artistic",
    color: "bg-violet-500",
    text: "text-violet-700",
    description: "Kreatif, ekspresif, dan senang menciptakan sesuatu.",
  },
  S: {
    name: "Social",
    color: "bg-rose-500",
    text: "text-rose-700",
    description: "Peduli, komunikatif, dan senang membantu orang lain.",
  },
  E: {
    name: "Enterprising",
    color: "bg-amber-500",
    text: "text-amber-700",
    description: "Persuasif, berinisiatif, dan senang memimpin.",
  },
  C: {
    name: "Conventional",
    color: "bg-cyan-500",
    text: "text-cyan-700",
    description: "Terorganisasi, teliti, dan menyukai sistem yang terstruktur.",
  },
};

const SCALE = [
  { value: 1, label: "Sangat tidak sesuai" },
  { value: 2, label: "Tidak sesuai" },
  { value: 3, label: "Netral" },
  { value: 4, label: "Sesuai" },
  { value: 5, label: "Sangat sesuai" },
];

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    credentials: "same-origin",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  let payload;

  try {
    payload = await response.json();
  } catch {
    throw new Error("Respons server tidak valid.");
  }

  if (!response.ok || payload.success === false) {
    const error = new Error(
      payload.message || "Terjadi kesalahan saat menghubungi server."
    );
    error.status = response.status;
    throw error;
  }

  return payload;
}

function getErrorMessage(error) {
  return error instanceof Error
    ? error.message
    : "Terjadi kesalahan yang tidak diketahui.";
}

function formatPercent(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return "Belum tersedia";
  }

  return `${number.toFixed(2)}%`;
}

export default function CareerDiscoveryPage() {
  const router = useRouter();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [attempt, setAttempt] = useState(null);
  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [completing, setCompleting] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const savingRef = useRef(false);

  async function logoutDemo() {
    try {
      const response = await fetch("/api/auth/demo-logout", {
        method: "POST",
        credentials: "same-origin",
      });
      if (!response.ok) throw new Error("Logout demo gagal.");
      router.push("/login");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadQuestions() {
      try {
        setLoading(true);
        setError("");

        const payload = await apiRequest(
          "/api/career-discovery/questions"
        );

        if (cancelled) return;

        if (
          payload.total !== 36 ||
          !Array.isArray(payload.data) ||
          payload.data.length !== 36
        ) {
          throw new Error(
            "Konfigurasi pertanyaan belum sesuai. Hubungi administrator."
          );
        }

        const counts = Object.fromEntries(
          DIMENSIONS.map((dimension) => [dimension, 0])
        );

        for (const question of payload.data) {
          if (!Object.hasOwn(counts, question.dimension)) {
            throw new Error("Ada pertanyaan dengan dimensi tidak valid.");
          }

          counts[question.dimension]++;
        }

        if (DIMENSIONS.some((dimension) => counts[dimension] !== 6)) {
          throw new Error(
            "Setiap dimensi RIASEC harus memiliki 6 pertanyaan."
          );
        }

        setQuestions(payload.data);
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadQuestions();

    return () => {
      cancelled = true;
    };
  }, []);

  const currentQuestion = questions[currentIndex];

  const answeredCount = useMemo(
    () =>
      questions.reduce((count, question) => {
        const value = answers[String(question.id)];
        return count + (Number.isInteger(value) && value >= 1 && value <= 5 ? 1 : 0);
      }, 0),
    [questions, answers]
  );

  const progress =
    questions.length > 0
      ? (answeredCount / questions.length) * 100
      : 0;

  const dimensionProgress = useMemo(() => {
    return DIMENSIONS.map((dimension) => {
      const relatedQuestions = questions.filter(
        (question) => question.dimension === dimension
      );

      const completed = relatedQuestions.filter(
        (question) =>
          Number.isInteger(answers[String(question.id)]) &&
          answers[String(question.id)] >= 1 &&
          answers[String(question.id)] <= 5
      ).length;

      return {
        dimension,
        completed,
        total: relatedQuestions.length,
      };
    });
  }, [questions, answers]);

  async function startAssessment() {
    try {
      setStarting(true);
      setError("");
      setNotice("");

      const payload = await apiRequest(
        "/api/career-discovery/attempts",
        {
          method: "POST",
        }
      );

      const answerPayload = await apiRequest(
        `/api/career-discovery/attempts/${payload.data.id}/answers`
      );
      if (
        answerPayload.data?.attemptId !== String(payload.data.id) ||
        !Array.isArray(answerPayload.data.answers) ||
        answerPayload.data.answers.length !== questions.length
      ) {
        throw new Error("Jawaban attempt tidak dapat dimuat dengan benar. Coba lagi.");
      }

      const restoredAnswers = {};
      for (const answer of answerPayload.data.answers) {
        const questionId = String(answer.questionId);
        if (
          !questions.some((question) => String(question.id) === questionId) ||
          (answer.value !== null &&
            (!Number.isInteger(answer.value) || answer.value < 1 || answer.value > 5))
        ) {
          throw new Error("Data jawaban attempt tidak valid. Hubungi administrator.");
        }
        if (answer.value !== null) restoredAnswers[questionId] = answer.value;
      }

      setAttempt(payload.data);
      setResult(null);
      setAnswers(restoredAnswers);
      const firstUnanswered = questions.findIndex(
        (question) => restoredAnswers[String(question.id)] === undefined
      );
      setCurrentIndex(firstUnanswered === -1 ? 0 : firstUnanswered);

      if (payload.resumed) {
        const restoredCount = Object.keys(restoredAnswers).length;
        setNotice(`Attempt sebelumnya dilanjutkan. ${restoredCount} jawaban tersimpan berhasil dimuat.`);
      } else {
        setNotice("Asesmen dimulai. Pilih jawaban yang paling sesuai.");
      }
    } catch (err) {
      if (err.status === 401) {
        router.push("/login?next=%2Fcareer-discovery");
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setStarting(false);
    }
  }

  async function selectAnswer(value) {
    if (!attempt || !currentQuestion || savingRef.current || completing) {
      return;
    }

    const questionId = currentQuestion.id;
    savingRef.current = true;
    setSaving(true);
    setError("");
    setNotice("");

    try {
      await apiRequest(
        `/api/career-discovery/attempts/${attempt.id}/answers`,
        {
          method: "PUT",
          body: JSON.stringify({
            answers: [{ questionId: Number(questionId), value }],
          }),
        }
      );

      setAnswers((previous) => ({ ...previous, [String(questionId)]: value }));
      setNotice("Jawaban berhasil disimpan.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  function goToQuestion(index) {
    if (index < 0 || index >= questions.length || savingRef.current || saving || completing) {
      return;
    }

    setCurrentIndex(index);
    setError("");
    setNotice("");
  }

  async function completeAssessment() {
    if (!attempt || savingRef.current || saving || completing) {
      return;
    }

    if (answeredCount !== questions.length) {
      setError(
        `Masih ada ${questions.length - answeredCount} pertanyaan yang belum dijawab.`
      );
      return;
    }

    try {
      setCompleting(true);
      setError("");
      setNotice("");

      const payload = await apiRequest(
        `/api/career-discovery/attempts/${attempt.id}/complete`,
        {
          method: "POST",
        }
      );

      setResult(payload.data);
      setNotice("Career Discovery berhasil diselesaikan.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCompleting(false);
    }
  }

  function resetView() {
    setAttempt(null);
    setAnswers({});
    setResult(null);
    setCurrentIndex(0);
    setError("");
    setNotice("");
  }

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[var(--background)] px-6">
        <div className="text-center">
          <LoaderCircle className="mx-auto mb-4 h-9 w-9 animate-spin text-brand" />
          <p className="font-medium text-slate-700">
            Menyiapkan Career Discovery...
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Memuat pertanyaan asesmen.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="bk-page bg-[var(--background)] text-ink">
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-blue-50 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-56 w-56 rounded-full bg-indigo-50 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <div className="mb-5 flex items-center gap-2 text-sm text-slate-500">
            <Compass className="h-4 w-4 text-brand" />
            <span>Eksplorasi Karier</span>
            <span>/</span>
            <span className="font-medium text-slate-700">
              Career Discovery
            </span>
            <span className="ml-auto hidden font-medium text-muted sm:inline">Assessment minat karier</span>
          </div>

          <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e2e8f0] bg-[#eff6ff] px-3 py-1.5 text-xs font-semibold text-brand">
                <Sparkles className="h-3.5 w-3.5" />
                Kenali potensi dirimu
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
                Temukan arah karier{" "}
                <span className="text-brand">yang cocok untukmu.</span>
              </h1>

              <p className="mt-5 max-w-xl leading-7 text-slate-600">
                Jawab pertanyaan tentang minat dan preferensimu untuk
                mendapatkan gambaran profil RIASEC serta rekomendasi jalur
                karier yang bisa kamu eksplorasi.
              </p>

              <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-600">
                <span className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 ring-1 ring-slate-200">
                  <CircleHelp className="h-4 w-4 text-brand" />
                  36 pertanyaan
                </span>
                <span className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 ring-1 ring-slate-200">
                  <Target className="h-4 w-4 text-emerald-600" />
                  6 dimensi RIASEC
                </span>
                <span className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 ring-1 ring-slate-200">
                  <BriefcaseBusiness className="h-4 w-4 text-violet-600" />
                  Rekomendasi karier
                </span>
              </div>
            </div>

            <div className="hidden h-44 w-44 items-center justify-center rounded-[2rem] border border-[#e2e8f0] bg-[#eff6ff] md:flex">
              <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-white shadow-lg shadow-[#1d4137]/10">
                <Compass className="h-16 w-16 text-brand" strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_310px]">
        <div className="min-w-0 space-y-6">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
            >
              <CircleHelp className="mt-0.5 h-5 w-5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {notice && !error && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <p>{notice}</p>
            </div>
          )}

          {!attempt && !result && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eff6ff] text-brand">
                <Compass className="h-6 w-6" />
              </div>

              <h2 className="mt-5 text-xl font-bold">
                Siap mengenal minat kariermu?
              </h2>

              <p className="mt-3 max-w-xl leading-7 text-slate-600">
                Jawab seluruh pertanyaan dengan jujur berdasarkan minatmu
                sendiri. Tidak ada jawaban benar atau salah. Pilih respons
                yang paling menggambarkan dirimu.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[
                  ["36", "Pertanyaan"],
                  ["6", "Dimensi minat"],
                  ["1 sampai 5", "Skala jawaban"],
                ].map(([value, label]) => (
                  <div
                    key={label}
                    className="rounded-xl bg-[#f8fafc] p-4"
                  >
                    <p className="text-xl font-bold text-slate-900">
                      {value}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">{label}</p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={startAssessment}
                disabled={starting}
                className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 font-semibold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {starting ? (
                  <>
                    <LoaderCircle className="h-5 w-5 animate-spin" />
                    Memulai asesmen...
                  </>
                ) : (
                  <>
                    Mulai / lanjutkan Career Discovery
                  </>
                )}
              </button>
            </section>
          )}

          {attempt && !result && currentQuestion && (
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_24px_rgba(29,65,55,0.045)]">
              <div className="border-b border-slate-100 p-5 sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Pertanyaan {currentIndex + 1} dari {questions.length}
                    </p>
                    <h2 className="mt-1 text-lg font-bold">
                      Career Discovery
                    </h2>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      DIMENSION_INFO[currentQuestion.dimension]?.text ??
                      "text-slate-700"
                    } bg-slate-100`}
                  >
                    {DIMENSION_INFO[currentQuestion.dimension]?.name ??
                      currentQuestion.dimension}
                  </span>
                </div>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-brand transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="mt-2 flex justify-between text-xs text-slate-500">
                  <span>{answeredCount} jawaban tersimpan</span>
                  <span>{Math.round(progress)}%</span>
                </div>
              </div>

              <div className="p-5 sm:p-7">
                <p className="text-sm leading-6 text-slate-500">
                  Seberapa sesuai pernyataan berikut dengan dirimu?
                </p>

                <h3 className="mt-4 text-xl font-semibold leading-8 sm:text-2xl">
                  {currentQuestion.statement}
                </h3>

                <div className="mt-7 space-y-3">
                  {SCALE.map((option) => {
                    const selected =
                      answers[currentQuestion.id] === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => selectAnswer(option.value)}
                        disabled={saving || completing}
                        aria-pressed={selected}
                        className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition disabled:cursor-wait disabled:opacity-70 ${
                          selected
                            ? "border-[#2563eb] bg-[#eff6ff] ring-2 ring-[#2563eb]/10"
                            : "border-slate-200 hover:border-[#93c5fd] hover:bg-[#f8fafc]"
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${
                            selected
                              ? "border-brand bg-brand text-white"
                              : "border-slate-300 bg-white text-slate-600"
                          }`}
                        >
                          {option.value}
                        </span>

                        <span className="flex-1 text-sm font-medium text-slate-700 sm:text-base">
                          {option.label}
                        </span>

                        {selected && (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-brand" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => goToQuestion(currentIndex - 1)}
                    disabled={currentIndex === 0 || saving || completing}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    {saving && (
                      <span className="flex items-center justify-center gap-2 text-sm text-slate-500">
                        <LoaderCircle className="h-4 w-4 animate-spin" />
                        Menyimpan...
                      </span>
                    )}

                    {currentIndex < questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => goToQuestion(currentIndex + 1)}
                        disabled={
                          answers[currentQuestion.id] === undefined ||
                          saving ||
                          completing
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Pertanyaan berikutnya
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={completeAssessment}
                        disabled={
                          answeredCount !== questions.length ||
                          saving ||
                          completing
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {completing ? (
                          <>
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                            Menghitung hasil...
                          </>
                        ) : (
                          <>
                            Selesaikan asesmen
                            <CheckCircle2 className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {result && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-7 w-7" />
              </div>

              <h2 className="mt-5 text-2xl font-bold">
                Asesmen berhasil diselesaikan!
              </h2>

              <p className="mt-2 leading-7 text-slate-600">
                Berikut hasil skor RIASEC dan rekomendasi jalur karier
                berdasarkan perhitungan sistem.
              </p>

              <div className="mt-8">
                <h3 className="font-bold">Skor RIASEC kamu</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Skor setiap dimensi memiliki rentang 6 sampai 30.
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {DIMENSIONS.map((dimension) => {
                    const score = Number(result.scores?.[dimension]);
                    const info = DIMENSION_INFO[dimension];

                    return (
                      <div
                        key={dimension}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-semibold">
                            {info.name}
                          </span>
                          <span className="text-sm font-bold">
                            {Number.isFinite(score) ? `${score}/30` : "Belum tersedia"}
                          </span>
                        </div>

                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${info.color}`}
                            style={{
                              width: `${
                                Number.isFinite(score)
                                  ? Math.max(0, Math.min(100, (score / 30) * 100))
                                  : 0
                              }%`,
                            }}
                          />
                        </div>

                        <p className="mt-2 text-xs leading-5 text-slate-500">
                          {info.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-9">
                <h3 className="font-bold">Rekomendasi jalur karier</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Diurutkan berdasarkan tingkat kecocokan yang dihitung
                  sistem.
                </p>

                <div className="mt-4 space-y-3">
                  {Array.isArray(result.recommendations) &&
                  result.recommendations.length > 0 ? (
                    result.recommendations.map((recommendation, index) => (
                      <div
                        key={`${recommendation.careerPathId}-${recommendation.profileVersion}`}
                        className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] font-bold text-brand">
                          #{recommendation.rank ?? index + 1}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold">
                            {recommendation.slug ? (
                              <Link
                                className="text-brand hover:underline"
                                href={`/career-paths/${encodeURIComponent(recommendation.slug)}`}
                              >
                                {recommendation.careerPathName ?? "Jalur karier"}
                              </Link>
                            ) : (
                              recommendation.careerPathName ?? "Jalur karier"
                            )}
                          </h4>
                          <p className="mt-1 text-sm text-slate-500">
                            Profil versi{" "}
                            {recommendation.profileVersion ?? "Belum tersedia"}
                          </p>
                        </div>

                        <div className="sm:text-right">
                          <p className="text-xl font-bold text-brand">
                            {formatPercent(recommendation.matchPercent)}
                          </p>
                          <p className="text-xs text-slate-500">
                            Kecocokan
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                      Belum ada rekomendasi yang tersedia.
                    </p>
                  )}
                </div>

                <p className="mt-4 text-xs leading-5 text-slate-500">
                  Hasil ini merupakan gambaran minat karier, bukan penilaian
                  mutlak atas kemampuan atau masa depanmu.
                </p>
              </div>

              <button
                type="button"
                onClick={resetView}
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 hover:bg-[#f8fafc]"
              >
                <RefreshCw className="h-4 w-4" />
                Kembali ke halaman awal
              </button>
            </section>
          )}
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-bold">Progres asesmen</h2>
            <p className="mt-1 text-sm text-slate-500">
              Pantau jawabanmu di setiap dimensi.
            </p>

            <div className="mt-5">
              <div className="flex items-end justify-between">
                <span className="text-sm text-slate-600">Penyelesaian</span>
                <span className="text-2xl font-bold">
                  {answeredCount}
                  <span className="text-sm font-medium text-slate-400">
                    /36
                  </span>
                </span>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-brand transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {dimensionProgress.map((item) => {
                const info = DIMENSION_INFO[item.dimension];

                return (
                  <div key={item.dimension}>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium">{info.name}</span>
                      <span className="text-slate-500">
                        {item.completed}/{item.total}
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${info.color}`}
                        style={{
                          width: `${
                            item.total > 0
                              ? (item.completed / item.total) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-brand" />
              <h2 className="font-bold">Tentang RIASEC</h2>
            </div>

            <p className="mt-3 text-sm leading-6 text-slate-600">
              RIASEC membagi minat karier ke dalam enam dimensi. Jawablah
              berdasarkan apa yang benar-benar kamu sukai, bukan hanya
              kemampuan yang sudah kamu miliki.
            </p>

            <div className="mt-4 space-y-3">
              {DIMENSIONS.map((dimension) => {
                const info = DIMENSION_INFO[dimension];

                return (
                  <div key={dimension} className="flex items-start gap-3">
                    <span
                      className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${info.color}`}
                    />
                    <div>
                      <p className="text-sm font-semibold">{info.name}</p>
                      <p className="mt-0.5 text-xs leading-5 text-slate-500">
                        {info.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </aside>
      </div>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>BakatKita | Career Discovery</p>
          <div className="flex items-center justify-between gap-4">
            <p>Kenali minatmu, eksplorasi pilihan kariermu.</p>
            {process.env.NODE_ENV === "development" && (
              <button
                type="button"
                onClick={logoutDemo}
                className="font-medium text-brand hover:text-brand-hover"
              >
                Logout demo
              </button>
            )}
          </div>
        </div>
      </footer>
    </main>
  );
}






