"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import CareerDiscoveryIntro from "@/components/career-discovery/career-discovery-intro";
import CareerDiscoveryWorkspace from "@/components/career-discovery/career-discovery-workspace";
import CareerDiscoveryResults from "@/components/career-discovery/career-discovery-results";

const DIMENSIONS = ["R", "I", "A", "S", "E", "C"];
const GUEST_ANSWERS_KEY = "bakatkita_cd_guest_answers";
const GUEST_RESULT_KEY = "bakatkita_cd_guest_result";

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
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    const error = new Error(
      payload?.message || "Terjadi kesalahan saat berkomunikasi dengan server."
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

function readSessionJson(key) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeSessionJson(key, value) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
}

export default function CareerDiscoveryClient({ isAuthenticated = false }) {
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

  useEffect(() => {
    let cancelled = false;

    async function loadQuestions() {
      try {
        setLoading(true);
        setError("");
        const payload = await apiRequest("/api/career-discovery/questions");
        if (!Array.isArray(payload.data) || payload.data.length !== 36) {
          throw new Error("Jumlah pertanyaan Career Discovery tidak sesuai.");
        }
        if (!cancelled) setQuestions(payload.data);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadQuestions();
    return () => {
      cancelled = true;
    };
  }, []);

  // Lanjutkan attempt aktif atau hasil selesai saat halaman di-refresh
  useEffect(() => {
    if (loading || questions.length === 0 || attempt || result) return undefined;
    const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const urlAttemptId = params?.get("attemptId");
    const isGuestUrl = params?.get("guest") === "1";
    const isGuestResultUrl = params?.get("guestResult") === "1";

    if (!isAuthenticated) {
      if (isGuestResultUrl) {
        const savedResult = readSessionJson(GUEST_RESULT_KEY);
        const savedAnswers = readSessionJson(GUEST_ANSWERS_KEY) || {};
        if (savedResult) {
          Promise.resolve().then(() => {
            setAnswers(savedAnswers);
            setAttempt({ id: "guest", status: "COMPLETED", isGuest: true });
            setResult(savedResult);
          });
          return undefined;
        }
      }
      if (isGuestUrl) {
        const savedAnswers = readSessionJson(GUEST_ANSWERS_KEY) || {};
        const firstUnanswered = questions.findIndex(
          (question) => savedAnswers[String(question.id)] === undefined
        );
        Promise.resolve().then(() => {
          setAttempt({ id: "guest", status: "IN_PROGRESS", isGuest: true });
          setAnswers(savedAnswers);
          setCurrentIndex(firstUnanswered === -1 ? 0 : firstUnanswered);
        });
      }
      return undefined;
    }

    if (!urlAttemptId || !/^[1-9]\d*$/.test(urlAttemptId)) return undefined;

    let cancelled = false;
    apiRequest(`/api/career-discovery/attempts/${urlAttemptId}/answers`)
      .then(async (answerPayload) => {
        if (cancelled || !answerPayload?.data) return;
        const restoredAnswers = {};
        for (const answer of answerPayload.data.answers || []) {
          if (answer.value !== null) restoredAnswers[String(answer.questionId)] = answer.value;
        }
        if (answerPayload.data.status === "COMPLETED") {
          const completedPayload = await apiRequest(
            `/api/career-discovery/attempts/${urlAttemptId}/complete`,
            { method: "POST" }
          );
          if (cancelled) return;
          setAnswers(restoredAnswers);
          setAttempt({ id: String(urlAttemptId), status: "COMPLETED" });
          setResult(completedPayload.data);
          return;
        }
        if (answerPayload.data.status !== "IN_PROGRESS") {
          window.history.replaceState(null, "", "/career-discovery");
          return;
        }
        setAttempt({ id: String(urlAttemptId), status: "IN_PROGRESS" });
        setAnswers(restoredAnswers);
        const firstUnanswered = questions.findIndex(
          (question) => restoredAnswers[String(question.id)] === undefined
        );
        setCurrentIndex(firstUnanswered === -1 ? 0 : firstUnanswered);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [loading, questions, attempt, result, isAuthenticated]);

  const currentQuestion = questions[currentIndex];

  const answeredCount = useMemo(
    () =>
      questions.reduce((count, question) => {
        const value = answers[String(question.id)];
        return count + (Number.isInteger(value) && value >= 1 && value <= 5 ? 1 : 0);
      }, 0),
    [questions, answers]
  );

  const dimensionProgress = useMemo(() => {
    return DIMENSIONS.map((dimension) => {
      const relatedQuestions = questions.filter((q) => q.dimension === dimension);
      const completed = relatedQuestions.filter(
        (q) =>
          Number.isInteger(answers[String(q.id)]) &&
          answers[String(q.id)] >= 1 &&
          answers[String(q.id)] <= 5
      ).length;
      return { dimension, completed, total: relatedQuestions.length };
    });
  }, [questions, answers]);

  async function startAssessment() {
    if (!isAuthenticated) {
      const savedAnswers = readSessionJson(GUEST_ANSWERS_KEY) || {};
      const validAnswers = {};
      for (const q of questions) {
        const val = savedAnswers[String(q.id)];
        if (Number.isInteger(val) && val >= 1 && val <= 5) {
          validAnswers[String(q.id)] = val;
        }
      }
      setError("");
      setNotice("");
      setResult(null);
      setAttempt({ id: "guest", status: "IN_PROGRESS", isGuest: true });
      setAnswers(validAnswers);
      const firstUnanswered = questions.findIndex(
        (question) => validAnswers[String(question.id)] === undefined
      );
      setCurrentIndex(firstUnanswered === -1 ? 0 : firstUnanswered);
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.delete("guestResult");
        url.searchParams.set("guest", "1");
        window.history.replaceState(null, "", url.pathname + url.search);
      }
      return;
    }

    try {
      setStarting(true);
      setError("");
      setNotice("");

      const payload = await apiRequest("/api/career-discovery/attempts", {
        method: "POST",
      });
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
        if (answer.value !== null) restoredAnswers[questionId] = answer.value;
      }

      setAttempt(payload.data);
      setResult(null);
      setAnswers(restoredAnswers);
      const firstUnanswered = questions.findIndex(
        (question) => restoredAnswers[String(question.id)] === undefined
      );
      setCurrentIndex(firstUnanswered === -1 ? 0 : firstUnanswered);
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("attemptId", String(payload.data.id));
        window.history.replaceState(null, "", url.pathname + url.search);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setStarting(false);
    }
  }

  async function selectAnswer(value) {
    if (!attempt || !currentQuestion || savingRef.current || completing) return;
    const questionId = String(currentQuestion.id);

    if (!isAuthenticated || attempt.isGuest) {
      const next = { ...answers, [questionId]: value };
      setAnswers(next);
      writeSessionJson(GUEST_ANSWERS_KEY, next);
      setError("");
      return;
    }

    savingRef.current = true;
    setSaving(true);
    setError("");
    setNotice("");

    try {
      await apiRequest(`/api/career-discovery/attempts/${attempt.id}/answers`, {
        method: "PUT",
        body: JSON.stringify({
          answers: [{ questionId: Number(questionId), value }],
        }),
      });
      setAnswers((previous) => ({ ...previous, [questionId]: value }));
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
    if (!attempt || savingRef.current || saving || completing) return;

    if (answeredCount !== questions.length) {
      setError(`Masih ada ${questions.length - answeredCount} pertanyaan yang belum dijawab.`);
      return;
    }

    try {
      setCompleting(true);
      setError("");
      setNotice("");

      if (!isAuthenticated || attempt.isGuest) {
        const payload = await apiRequest("/api/career-discovery/guest-complete", {
          method: "POST",
          body: JSON.stringify({
            answers: questions.map((q) => ({
              questionId: Number(q.id),
              value: answers[String(q.id)],
            })),
          }),
        });
        writeSessionJson(GUEST_RESULT_KEY, payload.data);
        setResult(payload.data);
        if (typeof window !== "undefined") {
          const url = new URL(window.location.href);
          url.searchParams.delete("guest");
          url.searchParams.set("guestResult", "1");
          window.history.replaceState(null, "", url.pathname + url.search);
        }
        return;
      }

      const payload = await apiRequest(
        `/api/career-discovery/attempts/${attempt.id}/complete`,
        { method: "POST" }
      );
      setResult(payload.data);
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("attemptId", String(attempt.id));
        window.history.replaceState(null, "", url.pathname + url.search);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCompleting(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[var(--background)] px-6">
        <div className="text-center">
          <LoaderCircle className="mx-auto mb-4 h-9 w-9 animate-spin text-brand" />
          <p className="font-medium text-slate-700">Menyiapkan Career Discovery...</p>
          <p className="mt-1 text-sm text-slate-500">Memuat pertanyaan asesmen.</p>
        </div>
      </main>
    );
  }

  if (!attempt && !result) {
    return (
      <main className="bk-page min-h-[70vh] bg-[var(--background)] text-ink">
        <CareerDiscoveryIntro
          starting={starting}
          onStart={startAssessment}
          error={error}
          notice={notice}
        />
      </main>
    );
  }

  if (attempt && !result && currentQuestion) {
    return (
      <main className="bk-page min-h-[70vh] bg-[var(--background)] text-ink">
        <CareerDiscoveryWorkspace
          questions={questions}
          currentIndex={currentIndex}
          answers={answers}
          answeredCount={answeredCount}
          saving={saving}
          completing={completing}
          error={error}
          onSelectAnswer={selectAnswer}
          onPrevious={() => goToQuestion(currentIndex - 1)}
          onNext={() => goToQuestion(currentIndex + 1)}
          onComplete={completeAssessment}
        />
      </main>
    );
  }

  return (
    <main className="bk-page min-h-[70vh] bg-[var(--background)] text-ink">
      {result && (
        <CareerDiscoveryResults
          result={result}
          questionsCount={questions.length}
          answeredCount={answeredCount}
          dimensionProgress={dimensionProgress}
          dimensionInfo={DIMENSION_INFO}
          isAuthenticated={isAuthenticated}
        />
      )}
    </main>
  );
}
