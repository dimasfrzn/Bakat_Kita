"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, FileText, LockKeyhole, Minus, Play, Plus } from "lucide-react";

function MaterialTypeIcon({ type }) {
  if (type === "VIDEO_LINK") return <Play className="h-4 w-4 shrink-0" aria-hidden="true" />;
  if (type === "FILE") return <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />;
  return <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />;
}

export default function ProgramCurriculumAccordion({ modules = [] }) {
  const [openModules, setOpenModules] = useState(() => new Set(modules[0] ? [modules[0].id] : []));
  const [selectedMaterial, setSelectedMaterial] = useState(null);

  function toggleModule(moduleId) {
    setOpenModules((current) => {
      const next = new Set(current);
      if (next.has(moduleId)) next.delete(moduleId);
      else next.add(moduleId);
      return next;
    });
  }

  if (!modules.length) {
    return <p className="rounded-2xl bg-slate-50 p-5 text-sm leading-6 text-slate-600">Kurikulum publik belum memiliki topik atau materi yang disetujui.</p>;
  }

  return <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
    {modules.map((module, index) => {
      const isOpen = openModules.has(module.id);
      const panelId = `program-module-${module.id}`;
      return <section key={module.id}>
        <h3>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={() => toggleModule(module.id)}
            className="flex min-h-[4.25rem] w-full items-center justify-between gap-4 px-4 py-3 text-left transition hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-public-royal sm:px-5"
          >
            <span className="min-w-0">
              <span className="block text-[11px] font-bold uppercase tracking-[.12em] text-public-royal">Topik {index + 1}</span>
              <span className="mt-1 block truncate text-sm font-bold text-public-navy">{module.title}</span>
              <span className="mt-1 block text-xs text-slate-600">{module.materials.length} materi</span>
            </span>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-sky-200 text-public-royal" aria-hidden="true">
              {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            </span>
          </button>
        </h3>
        {isOpen && <div id={panelId} className="border-t border-slate-100 px-3 py-2 sm:px-4">
          {module.materials.length ? <ul className="divide-y divide-slate-100">
            {module.materials.map((material) => {
              const selected = selectedMaterial === material.id;
              const accessId = `material-access-${material.id}`;
              return <li key={material.id}>
                <button
                  type="button"
                  aria-expanded={selected}
                  aria-controls={accessId}
                  aria-label={`${material.title}, materi terkunci`}
                  onClick={() => setSelectedMaterial((current) => current === material.id ? null : material.id)}
                  className="flex min-h-12 w-full items-center gap-3 rounded-lg px-2 py-3 text-left text-sm text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-public-royal"
                >
                  <MaterialTypeIcon type={material.type} />
                  <span className="min-w-0 flex-1 break-words">{material.title}</span>
                  <LockKeyhole className="h-4 w-4 shrink-0 text-slate-500" aria-label="Terkunci" />
                </button>
                {selected && <div id={accessId} className="mb-3 ml-9 rounded-xl bg-sky-50 p-3 text-sm leading-6 text-slate-700">
                  <p>Materi ini hanya dapat dibuka oleh peserta yang memiliki enrollment aktif atau selesai.</p>
                  <Link href="#enrollment-action" className="mt-2 inline-flex min-h-9 items-center font-bold text-public-royal underline underline-offset-2">Lihat pilihan pendaftaran</Link>
                </div>}
              </li>;
            })}
          </ul> : <p className="px-2 py-4 text-sm text-slate-600">Belum ada materi disetujui pada topik ini.</p>}
        </div>}
      </section>;
    })}
  </div>;
}
