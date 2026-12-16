"use client";

import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Sparkles } from "lucide-react";

const RADAR_AXES = [
  { code: "I", name: "Investigative", angleDeg: -90 },
  { code: "R", name: "Realistic", angleDeg: -30 },
  { code: "A", name: "Artistic", angleDeg: 30 },
  { code: "S", name: "Social", angleDeg: 90 },
  { code: "E", name: "Enterprising", angleDeg: 150 },
  { code: "C", name: "Conventional", angleDeg: 210 },
];

const TIE_BREAK_ORDER = ["R", "I", "A", "S", "E", "C"];

function formatPercent(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0%";
  return `${num.toFixed(2)}%`;
}

function polarToCartesian(cx, cy, radius, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function RiasecRadarChart({ scores }) {
  const cx = 160;
  const cy = 148;
  const maxRadius = 86;
  const maxScore = 30;
  const rings = [0.25, 0.5, 0.75, 1];

  const dataPoints = RADAR_AXES.map((axis) => {
    const raw = Number(scores?.[axis.code] ?? 0);
    const clamped = Math.max(0, Math.min(maxScore, Number.isFinite(raw) ? raw : 0));
    const r = (clamped / maxScore) * maxRadius;
    return {
      ...axis,
      score: clamped,
      point: polarToCartesian(cx, cy, r, axis.angleDeg),
    };
  });

  const polygonPoints = dataPoints.map((d) => `${d.point.x.toFixed(1)},${d.point.y.toFixed(1)}`).join(" ");

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 320 296"
        className="mx-auto h-auto w-full max-w-[320px]"
        role="img"
        aria-label="Radar chart enam dimensi RIASEC"
      >
        {/* Concentric grid rings */}
        {rings.map((ratio) => {
          const ringPoints = RADAR_AXES.map((axis) => {
            const p = polarToCartesian(cx, cy, maxRadius * ratio, axis.angleDeg);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(" ");
          return (
            <polygon
              key={ratio}
              points={ringPoints}
              fill="none"
              stroke="#dbeafe"
              strokeWidth="1"
            />
          );
        })}

        {/* Axis lines */}
        {RADAR_AXES.map((axis) => {
          const end = polarToCartesian(cx, cy, maxRadius, axis.angleDeg);
          return (
            <line
              key={axis.code}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          );
        })}

        {/* Data polygon */}
        <polygon
          points={polygonPoints}
          fill="rgba(16, 95, 190, 0.18)"
          stroke="#105fbe"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {dataPoints.map((d) => (
          <circle
            key={d.code}
            cx={d.point.x}
            cy={d.point.y}
            r="4"
            fill="#105fbe"
            stroke="#ffffff"
            strokeWidth="1.5"
          />
        ))}

        {/* Axis labels + score pills */}
        {dataPoints.map((d) => {
          const labelPos = polarToCartesian(cx, cy, maxRadius + 30, d.angleDeg);
          const textAnchor =
            Math.abs(Math.cos((d.angleDeg * Math.PI) / 180)) < 0.2
              ? "middle"
              : Math.cos((d.angleDeg * Math.PI) / 180) > 0
                ? "start"
                : "end";
          const pillX =
            textAnchor === "middle"
              ? labelPos.x - 14
              : textAnchor === "start"
                ? labelPos.x
                : labelPos.x - 28;
          return (
            <g key={`label-${d.code}`}>
              <text
                x={labelPos.x}
                y={labelPos.y - 6}
                textAnchor={textAnchor}
                className="fill-[#0f2942] text-[10px] font-bold"
              >
                {d.name}
              </text>
              <text
                x={labelPos.x}
                y={labelPos.y + 5}
                textAnchor={textAnchor}
                className="fill-[#475569] text-[9px] font-semibold"
              >
                ({d.code})
              </text>
              <rect
                x={pillX}
                y={labelPos.y + 9}
                width="28"
                height="15"
                rx="4"
                fill="#105fbe"
              />
              <text
                x={pillX + 14}
                y={labelPos.y + 19.5}
                textAnchor="middle"
                className="fill-white text-[9px] font-bold"
              >
                {d.score}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function CareerDiscoveryResults({
  result,
  questionsCount,
  answeredCount,
  dimensionProgress,
  dimensionInfo,
  isAuthenticated = false,
}) {
  const sortedDimensions = TIE_BREAK_ORDER.map((code) => ({
    code,
    score: Number(result.scores?.[code] ?? 0),
    info: dimensionInfo[code],
  })).sort(
    (a, b) =>
      b.score - a.score ||
      TIE_BREAK_ORDER.indexOf(a.code) - TIE_BREAK_ORDER.indexOf(b.code)
  );

  const dominant = sortedDimensions[0];
  const recommendations = Array.isArray(result.recommendations) ? result.recommendations : [];
  const suggestedSkills = Array.isArray(result.suggestedSkills) ? result.suggestedSkills : [];
  const recommendedPrograms = Array.isArray(result.recommendedPrograms)
    ? result.recommendedPrograms
    : [];

  const programSlugs = recommendedPrograms.map((p) => p.slug).filter(Boolean);
  const programHref =
    programSlugs.length > 0
      ? `/program-belajar?programs=${encodeURIComponent(programSlugs.join(","))}`
      : recommendations[0]?.slug
        ? `/program-belajar?category=${encodeURIComponent(recommendations[0].slug)}`
        : "/program-belajar";

  const careerPathsHref = isAuthenticated ? "/career-paths" : "/login?next=%2Fcareer-paths";

  const overallPercent =
    questionsCount > 0 ? Math.min(100, Math.round((answeredCount / questionsCount) * 100)) : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(290px,0.8fr)] lg:items-start">
        {/* KOLOM KIRI */}
        <div className="min-w-0 space-y-5">
          {/* ALERT SUKSES */}
          <div
            role="status"
            className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-[#f0fdf4] px-4 py-3 text-sm font-medium text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>Career Discovery berhasil diselesaikan.</span>
          </div>

          {/* HERO BANNER HASIL */}
          <section
            aria-labelledby="results-hero-title"
            className="relative overflow-hidden rounded-[26px] border border-white/85 shadow-[0_18px_46px_rgba(14,116,214,0.12)] sm:rounded-[30px]"
            style={{
              background:
                "linear-gradient(108deg, #F5FAFF 0%, #FFFFFF 36%, #E3F3FF 67%, #B8E3FF 100%)",
            }}
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
              <div
                className="absolute right-[6%] top-[6%] h-[240px] w-[240px] rounded-full blur-3xl sm:h-[300px] sm:w-[300px]"
                style={{
                  background:
                    "radial-gradient(circle, rgba(125,211,252,0.58) 0%, rgba(56,189,248,0.22) 50%, transparent 74%)",
                }}
              />
              <svg
                viewBox="0 0 1200 380"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                <defs>
                  <linearGradient id="cdResWaveBack" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#93D5FF" stopOpacity="0.18" />
                    <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.48" />
                  </linearGradient>
                  <linearGradient id="cdResWaveMid" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.2" />
                    <stop offset="48%" stopColor="#7DD3FC" stopOpacity="0.42" />
                    <stop offset="100%" stopColor="#2589FF" stopOpacity="0.52" />
                  </linearGradient>
                  <linearGradient id="cdResWaveRightSwoosh" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#1D7AFC" stopOpacity="0.78" />
                  </linearGradient>
                </defs>
                <path
                  d="M 610,380 C 760,340 880,255 1015,215 C 1095,192 1155,155 1200,115 L 1200,380 Z"
                  fill="url(#cdResWaveRightSwoosh)"
                />
                <path
                  d="M 110,380 C 290,345 435,280 595,285 C 745,290 830,350 970,330 C 1075,315 1145,260 1200,225 L 1200,380 Z"
                  fill="url(#cdResWaveBack)"
                />
                <path
                  d="M 240,380 C 415,355 520,295 660,305 C 795,315 895,372 1045,355 C 1120,346 1165,320 1200,298 L 1200,380 Z"
                  fill="url(#cdResWaveMid)"
                />
                <path
                  d="M 240,380 C 415,355 520,295 660,305 C 795,315 895,372 1045,355 C 1120,346 1165,320 1200,298"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.72)"
                  strokeWidth="2.2"
                />
              </svg>
            </div>

            <div className="relative z-10 grid items-end gap-4 sm:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
              <div className="self-center p-6 sm:py-7 sm:pl-8 sm:pr-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-sky-200/90 bg-white/90 px-3.5 py-1 text-xs font-bold text-[#086BFF] shadow-[0_4px_14px_rgba(14,116,214,0.1)]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Career Discovery
                </span>

                <h1
                  id="results-hero-title"
                  className="mt-3.5 text-2xl font-extrabold leading-tight tracking-tight text-[#092B70] sm:text-[1.75rem]"
                >
                  Asesmen Berhasil Diselesaikan!
                </h1>

                <p className="mt-2 text-sm font-medium leading-6 text-[#4A638D]">
                  Terima kasih telah menyelesaikan seluruh {questionsCount} pertanyaan. Berikut adalah hasil analisis minat karier untukmu.
                </p>
              </div>

              <div className="flex items-end justify-center px-4 pt-2 sm:justify-end sm:px-6 sm:pt-4">
                <Image
                  src="/images/career-discovery/ava.png"
                  alt="Avatar BakatKita Career Discovery"
                  width={1312}
                  height={1199}
                  priority
                  sizes="(max-width: 640px) 100vw, 42vw"
                  className="h-auto max-h-[220px] w-auto max-w-full select-none object-contain object-bottom drop-shadow-[0_14px_28px_rgba(9,43,112,0.18)] sm:max-h-[240px]"
                />
              </div>
            </div>
          </section>

          {/* PROFIL MINAT KARIER (RIASEC) */}
          <section
            aria-labelledby="riasec-profile-title"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
          >
            <h2 id="riasec-profile-title" className="text-lg font-bold text-ink">
              Profil Minat Karier (RIASEC)
            </h2>
            <p className="mt-1 text-sm text-body">
              Gambaran skor enam dimensi RIASEC berdasarkan jawabanmu.
            </p>

            <div className="mt-5 grid gap-6 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:items-center">
              <RiasecRadarChart scores={result.scores} />

              <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                <h3 className="text-sm font-bold text-ink">Urutan Skor Dimensi</h3>
                <ol className="mt-3.5 space-y-3">
                  {sortedDimensions.map((item, idx) => {
                    const percent = Math.max(0, Math.min(100, (item.score / 30) * 100));
                    return (
                      <li key={item.code} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-2 font-semibold text-ink">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#eff6ff] text-[11px] font-bold text-brand">
                              {idx + 1}
                            </span>
                            <span>
                              {item.info.name} ({item.code})
                            </span>
                          </span>
                          <span className="font-bold tabular-nums text-ink">{item.score}/30</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-brand"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </section>

          {/* REKOMENDASI ARAH KARIER */}
          <section
            aria-labelledby="career-recommendations-title"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
          >
            <h2 id="career-recommendations-title" className="text-lg font-bold text-ink">
              Rekomendasi Arah Karier
            </h2>
            <p className="mt-1 text-sm text-body">
              Beberapa pilihan karier yang paling sesuai dengan profil minatmu.
            </p>

            <div className="mt-4 space-y-3">
              {recommendations.length > 0 ? (
                recommendations.map((rec, index) => (
                  <article
                    key={`${rec.careerPathId}-${rec.profileVersion}`}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-sm font-bold text-brand">
                        {rec.rank ?? index + 1}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-ink">{rec.careerPathName}</h3>
                        {rec.careerPathDescription && (
                          <p className="mt-0.5 text-sm leading-5 text-body">
                            {rec.careerPathDescription}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 sm:text-right">
                      <p className="text-lg font-bold tabular-nums text-brand">
                        {formatPercent(rec.matchPercent)}
                      </p>
                      <p className="text-xs text-muted">Kecocokan</p>
                    </div>
                  </article>
                ))
              ) : (
                <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  Belum ada rekomendasi arah karier yang tersedia.
                </p>
              )}
            </div>
          </section>

          {/* TOMBOL AKSI BAWAH: DEFAULT PUTIH, HOVER BIRU */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              href={careerPathsHref}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-ink shadow-2xs transition hover:border-brand hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Pilih Career Path
            </Link>
            <Link
              href={programHref}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-ink shadow-2xs transition hover:border-brand hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Lihat Rekomendasi Program
            </Link>
          </div>
        </div>

        {/* KOLOM KANAN */}
        <aside className="space-y-5">
          {/* PROGRESS ASESMEN */}
          <section
            aria-labelledby="progress-aside-title"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
          >
            <h2 id="progress-aside-title" className="text-base font-bold text-ink">
              Progress asesmen
            </h2>
            <p className="mt-1 text-xs text-body">Pantau jawabanmu di setiap dimensi.</p>

            <div className="mt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-body">Penyelesaian</span>
                <span className="font-bold tabular-nums text-ink">
                  {answeredCount}/{questionsCount}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
            </div>

            <ul className="mt-5 space-y-3">
              {dimensionProgress.map((item) => {
                const info = dimensionInfo[item.dimension];
                const dimPercent =
                  item.total > 0 ? Math.min(100, Math.round((item.completed / item.total) * 100)) : 0;
                return (
                  <li key={item.dimension} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">{info?.name || item.dimension}</span>
                      <span className="font-semibold tabular-nums text-muted">
                        {item.completed}/{item.total}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${info?.color || "bg-brand"}`}
                        style={{ width: `${dimPercent}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* PROFIL DOMINAN KAMU */}
          {dominant && (
            <section
              aria-labelledby="dominant-profile-title"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
            >
              <h2 id="dominant-profile-title" className="text-base font-bold text-ink">
                Profil Dominan Kamu
              </h2>
              <div className="mt-3 rounded-xl bg-[#eff6ff] p-4">
                <p className="text-lg font-bold text-brand">
                  {dominant.info.name} ({dominant.code})
                </p>
                <p className="mt-2 text-xs leading-5 text-body">
                  Kamu cenderung {dominant.info.description.charAt(0).toLowerCase()}
                  {dominant.info.description.slice(1)}
                </p>
              </div>
            </section>
          )}

          {/* SARAN PENGEMBANGAN SKILL */}
          <section
            aria-labelledby="suggested-skills-title"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
          >
            <h2 id="suggested-skills-title" className="text-base font-bold text-ink">
              Saran Pengembangan Skill
            </h2>
            <p className="mt-1 text-xs text-body">
              Tingkatkan potensi kariermu dengan mengembangkan skill berikut.
            </p>
            {suggestedSkills.length > 0 ? (
              <ul className="mt-3.5 space-y-2">
                {suggestedSkills.map((skill) => (
                  <li
                    key={skill.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-ink"
                  >
                    {skill.name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-muted">
                Saran skill akan tampil setelah rekomendasi arah karier tersedia.
              </p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
