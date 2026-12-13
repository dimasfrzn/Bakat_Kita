"use client";

import Image from "next/image";
import { useState } from "react";

export default function ProgramImage({ src, alt, sizes, priority = false, className = "object-cover" }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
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
