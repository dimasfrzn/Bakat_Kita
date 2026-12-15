"use client";

import Link from "next/link";

export default function AssessmentHeader({
  breadcrumbs,
  eyebrow,
  title,
  description,
}) {
  return (
    <header className="mb-6">
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          return (
            <span key={crumb.label} className="inline-flex items-center gap-2">
              {index > 0 && (
                <span aria-hidden="true" className="text-slate-400">
                  /
                </span>
              )}
              {isLast || !crumb.href ? (
                <span className="font-medium text-ink">{crumb.label}</span>
              ) : (
                <Link href={crumb.href} className="font-medium text-brand hover:underline">
                  {crumb.label}
                </Link>
              )}
            </span>
          );
        })}
      </nav>
      <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand">{eyebrow}</p>
      <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1>
      {description && (
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-body sm:text-[15px]">{description}</p>
      )}
    </header>
  );
}
