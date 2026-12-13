import {
  BarChart3,
  Braces,
  ChartNoAxesCombined,
  Code2,
  Database,
  Layers3,
  MonitorPlay,
  Palette,
  PenTool,
  Presentation,
  Sheet,
} from "lucide-react";

const courseIcons = [
  Code2,
  Braces,
  Layers3,
  Database,
  Palette,
  PenTool,
  Layers3,
  Sheet,
  Database,
  ChartNoAxesCombined,
];

const courseTones = [
  "bg-cyan-100 text-cyan-800",
  "bg-amber-100 text-amber-800",
  "bg-sky-100 text-sky-800",
  "bg-teal-100 text-teal-800",
  "bg-indigo-100 text-indigo-800",
  "bg-violet-100 text-violet-800",
  "bg-blue-100 text-blue-800",
  "bg-emerald-100 text-emerald-800",
  "bg-slate-100 text-slate-800",
  "bg-orange-100 text-orange-800",
];

export function CareerHeroArt({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 620 500" role="img" aria-label="Ilustrasi peserta belajar dan merancang perjalanan karier" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hero-surface" x1="100" x2="510" y1="70" y2="430" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ECFEFF" />
          <stop offset="1" stopColor="#BAE6FD" />
        </linearGradient>
        <linearGradient id="hero-shirt" x1="210" x2="380" y1="245" y2="385" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22D3EE" />
          <stop offset="1" stopColor="#0891B2" />
        </linearGradient>
        <linearGradient id="hero-laptop" x1="254" x2="482" y1="267" y2="430" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F8FAFC" />
          <stop offset="1" stopColor="#CBD5E1" />
        </linearGradient>
        <filter id="hero-shadow" x="90" y="36" width="465" height="444" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="20" stdDeviation="18" floodColor="#0E7490" floodOpacity=".12" />
        </filter>
      </defs>
      <path d="M93 379c-43-62-49-146-8-221C126 72 232 33 338 48c110 15 195 87 204 184 11 108-55 187-160 212-113 27-230 0-289-65Z" fill="url(#hero-surface)" />
      <circle cx="491" cy="112" r="30" fill="#CFFAFE" />
      <circle cx="127" cy="144" r="11" fill="#67E8F9" />
      <circle cx="456" cy="402" r="14" fill="#A5F3FC" />
      <g filter="url(#hero-shadow)">
        <ellipse cx="323" cy="425" rx="164" ry="25" fill="#0E7490" fillOpacity=".12" />
        <path d="M185 398c8-77 33-127 81-151 17-9 39-15 64-15 29 0 53 8 72 24 30 26 43 77 48 142H185Z" fill="url(#hero-shirt)" />
        <path d="M223 394c4-50 17-86 41-110l22 107h-63ZM393 391c-6-49-18-85-41-108l-13 109h54Z" fill="#0E7490" fillOpacity=".44" />
        <path d="M276 215c-2-42 16-71 51-72 33-1 54 23 54 64 0 42-21 73-55 74-31 1-48-25-50-66Z" fill="#F4C7A1" />
        <path d="M273 201c-7-50 21-83 63-83 32 0 53 18 58 47-21-2-36-13-49-29-13 24-38 40-72 43v22Z" fill="#1E293B" />
        <path d="M292 222c9 8 20 8 28 0M337 221c8 7 18 7 26 0" fill="none" stroke="#334155" strokeLinecap="round" strokeWidth="4" />
        <path d="M312 250c9 6 19 6 28 0" fill="none" stroke="#C2413B" strokeLinecap="round" strokeWidth="4" />
        <path d="m265 247-23 41 34 31 23-41-34-31ZM384 247l28 37-32 35-27-37 31-35Z" fill="#0891B2" />
        <path d="M249 307c-22 12-37 28-48 49M401 305c18 9 36 20 50 38" fill="none" stroke="#F4C7A1" strokeLinecap="round" strokeWidth="17" />
        <path d="M230 300h181v121H230z" rx="13" fill="url(#hero-laptop)" />
        <path d="M248 316h145v83H248z" rx="7" fill="#0F172A" />
        <path d="M263 336h63M263 352h48M263 368h76" stroke="#67E8F9" strokeLinecap="round" strokeWidth="5" />
        <path d="M219 419h205l22 15H199l20-15Z" fill="#94A3B8" />
      </g>
      <g fill="#fff" stroke="#BAE6FD" strokeWidth="2">
        <rect x="406" y="145" width="142" height="70" rx="18" />
        <rect x="82" y="271" width="150" height="70" rx="18" />
        <rect x="420" y="306" width="126" height="68" rx="18" />
      </g>
      <g fill="#0891B2">
        <circle cx="430" cy="180" r="12" />
        <path d="m430 173 2.3 5 5.2.5-3.9 3.4 1.2 5.1-4.8-2.7-4.6 2.7 1-5.1-3.8-3.4 5.2-.5 2.2-5Z" fill="#fff" />
        <rect x="103" y="290" width="34" height="31" rx="8" />
        <path d="M111 312v-8l6-5 5 4 7-7" fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="3" />
        <circle cx="443" cy="340" r="13" />
        <path d="m438 340 4 4 7-9" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
      </g>
      <path d="M462 180h68M145 306h65M466 341h52" stroke="#94A3B8" strokeLinecap="round" strokeWidth="3" />
      <circle cx="545" cy="246" r="5" fill="#22D3EE" />
      <circle cx="155" cy="103" r="5" fill="#0891B2" />
    </svg>
  );
}

export function CareerPathArt({ kind, className = "" }) {
  const Icon = kind === "design" ? Palette : kind === "data" ? BarChart3 : Code2;
  const tone = kind === "design" ? "#7C3AED" : kind === "data" ? "#0F766E" : "#0891B2";
  const soft = kind === "design" ? "#EDE9FE" : kind === "data" ? "#CCFBF1" : "#CFFAFE";

  return (
    <div className={`relative flex h-44 items-center justify-center overflow-hidden bg-[var(--bk-primary-light)] ${className}`} aria-hidden="true">
      <span className="absolute left-7 top-8 h-20 w-20 rounded-full opacity-70" style={{ backgroundColor: soft }} />
      <span className="absolute bottom-[-2.4rem] right-5 h-32 w-32 rounded-full border-[18px] opacity-70" style={{ borderColor: soft }} />
      <div className="relative flex h-24 w-32 -rotate-3 items-center justify-center rounded-2xl border border-white bg-white shadow-[0_14px_28px_rgba(15,23,42,0.12)]">
        <div className="flex h-16 w-24 items-center justify-center rounded-xl" style={{ backgroundColor: soft, color: tone }}>
          <Icon aria-hidden="true" className="h-10 w-10" strokeWidth={1.8} />
        </div>
        <span className="absolute -bottom-3 h-3 w-40 rounded-full bg-slate-300" />
      </div>
      <span className="absolute right-[22%] top-8 flex h-10 w-10 items-center justify-center rounded-xl border border-white bg-white text-brand shadow-sm">
        <Presentation className="h-5 w-5" />
      </span>
      <span className="absolute bottom-7 left-[23%] h-3 w-3 rounded-full bg-cyan-400" />
    </div>
  );
}

export function CourseArt({ index, className = "" }) {
  const Icon = courseIcons[index % courseIcons.length];
  return (
    <div className={`relative flex h-32 items-center justify-center overflow-hidden ${courseTones[index % courseTones.length]} ${className}`} aria-hidden="true">
      <span className="absolute -left-4 -top-7 h-24 w-24 rounded-full bg-white/45" />
      <span className="absolute -bottom-8 -right-2 h-24 w-24 rounded-full border-[14px] border-white/45" />
      <div className="relative flex h-[4.5rem] w-28 items-center justify-center rounded-xl border border-white/80 bg-white/90 shadow-sm">
        <Icon className="h-9 w-9" strokeWidth={1.7} />
        <span className="absolute -bottom-2 h-2 w-32 rounded-full bg-slate-400/60" />
      </div>
      <span className="absolute right-5 top-4 h-2 w-2 rounded-full bg-white" />
      <span className="absolute bottom-4 left-6 h-1.5 w-8 rounded-full bg-white/80" />
    </div>
  );
}

export function PortfolioArt({ kind, className = "" }) {
  const Icon = kind === "design" ? PenTool : kind === "data" ? ChartNoAxesCombined : MonitorPlay;
  return (
    <div className={`flex h-28 w-full items-center justify-center rounded-2xl bg-[var(--bk-primary-light)] ${className}`} aria-hidden="true">
      <div className="flex h-16 w-24 items-center justify-center rounded-xl border border-white bg-white text-brand shadow-sm">
        <Icon className="h-8 w-8" strokeWidth={1.7} />
      </div>
    </div>
  );
}
