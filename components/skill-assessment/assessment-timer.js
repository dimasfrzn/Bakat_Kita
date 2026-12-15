"use client";

import { useEffect, useRef, useState } from "react";

function computeRemainingSeconds(deadlineAt) {
  if (!deadlineAt) return 0;
  const targetMs = new Date(deadlineAt).getTime();
  if (Number.isNaN(targetMs)) return 0;
  return Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
}

function formatTimer(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function AssessmentTimer({ deadlineAt, onExpire, disabled = false }) {
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    computeRemainingSeconds(deadlineAt)
  );
  const expiredFiredRef = useRef(false);

  useEffect(() => {
    expiredFiredRef.current = false;
    const sync = () => {
      const next = computeRemainingSeconds(deadlineAt);
      setRemainingSeconds(next);
      if (next <= 0 && !expiredFiredRef.current && !disabled) {
        expiredFiredRef.current = true;
        onExpire?.();
      }
    };
    sync();
    const timer = setInterval(sync, 1000);
    return () => clearInterval(timer);
  }, [deadlineAt, disabled, onExpire]);

  const isLow = remainingSeconds > 0 && remainingSeconds <= 300;

  return (
    <section
      aria-label="Sisa waktu pengerjaan"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
    >
      <div
        className={`rounded-xl px-4 py-3 ${
          isLow ? "bg-amber-50 text-amber-900" : "bg-[#eff6ff] text-ink"
        }`}
      >
        <p className="text-xs font-medium text-body">Sisa Waktu</p>
        <p className="mt-0.5 text-2xl font-bold tabular-nums tracking-tight sm:text-3xl">
          {formatTimer(remainingSeconds)}
        </p>
      </div>
    </section>
  );
}
