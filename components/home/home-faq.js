"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";

/**
 * FAQ Beranda — single-open accordion.
 * Setiap item dikontrol lewat id unik; hanya satu jawaban terbuka dalam satu waktu.
 * Grid memakai items-start agar kartu di kolom sebelah tidak ikut meregang.
 */
export default function HomeFaq({ items }) {
  const [openId, setOpenId] = useState(null);
  const baseId = useId();

  return (
    <div className="mt-8 grid items-start gap-3.5 md:grid-cols-2">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const buttonId = `${baseId}-${item.id}-button`;
        const panelId = `${baseId}-${item.id}-panel`;
        return (
          <div
            key={item.id}
            className={`overflow-hidden rounded-2xl border bg-white transition-colors duration-200 ${
              isOpen
                ? "border-sky-200 shadow-[0_12px_28px_rgba(16,43,85,0.08)]"
                : "border-slate-200/90 shadow-xs"
            }`}
          >
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-public-navy transition hover:bg-sky-50/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-public-royal"
              >
                <span>{item.question}</span>
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition duration-200 ${
                    isOpen ? "rotate-45 bg-[#105fbe] text-white" : "bg-sky-50 text-[#105fbe]"
                  }`}
                  aria-hidden="true"
                >
                  <Plus className="h-4 w-4" />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden" inert={!isOpen}>
                <p className="border-t border-slate-100 px-5 py-4 text-sm leading-6 text-slate-600">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
