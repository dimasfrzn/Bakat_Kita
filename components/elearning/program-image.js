"use client";

import Image from "next/image";
import { BookOpenCheck } from "lucide-react";
import { useState } from "react";

export default function ProgramImage({ src, alt, sizes, priority = false, className = "object-cover" }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <div role="img" aria-label={alt || "Ilustrasi Program BakatKita belum tersedia"} className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-hidden bg-gradient-to-br from-sky-100 via-white to-blue-100 p-5 text-center">
    <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-sky-200 bg-white/80 text-public-royal shadow-sm">
      <BookOpenCheck className="h-8 w-8" aria-hidden="true" />
    </span>
    <span className="text-xs font-semibold text-slate-600">Ilustrasi program belum tersedia</span>
  </div>;
  return <Image
    src={src}
    alt={alt}
    fill
    priority={priority}
    sizes={sizes}
    className={className}
    onError={() => setFailed(true)}
  />;
}
