"use client";

import Link from "next/link";
import { useState } from "react";
import { Calendar, Check, Crown } from "lucide-react";

/**
 * Shared 3-column pricing cards grid with identical layout, gradients, badge,
 * hover/focus elevation, and responsiveness across Program Belajar & Review CV AI.
 */
export default function PricingCardsGrid({
  sectionId = "paket-langganan",
  eyebrow = null,
  title,
  subtitle,
  plans = [],
  defaultFeaturedId = "6-bulan",
  onPlanSelect = null,
  footerNotice = null,
}) {
  const [activePlanId, setActivePlanId] = useState(defaultFeaturedId);

  return (
    <section id={sectionId} className="pb-14 pt-4 sm:pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-sky-100 bg-white/90 px-5 py-9 shadow-[0_12px_36px_rgba(16,43,85,.06)] sm:px-8 sm:py-11">
          <div className="mx-auto max-w-2xl text-center">
            {eyebrow && (
              <span className="mb-2.5 inline-flex rounded-full bg-sky-100 px-3.5 py-1 text-xs font-bold text-[#105fbe]">
                {eyebrow}
              </span>
            )}
            <h2 className="text-2xl font-extrabold tracking-tight text-public-navy sm:text-3xl">
              {title}
            </h2>
            <p className="mt-2.5 text-sm leading-6 text-slate-600">{subtitle}</p>
          </div>

          <div
            onMouseLeave={() => setActivePlanId(defaultFeaturedId)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setActivePlanId(defaultFeaturedId);
              }
            }}
            className="mt-10 grid items-stretch gap-7 md:grid-cols-3 md:gap-5"
          >
            {plans.map((plan) => {
              const isElevated = activePlanId === plan.id;

              return (
                <article
                  key={plan.id}
                  tabIndex={0}
                  onMouseEnter={() => setActivePlanId(plan.id)}
                  onFocus={() => setActivePlanId(plan.id)}
                  className={`relative flex flex-col rounded-3xl border-2 bg-white outline-none transition-all duration-300 ease-out focus-visible:ring-2 focus-visible:ring-[#105fbe] focus-visible:ring-offset-2 ${
                    isElevated
                      ? "-translate-y-2 border-[#105fbe] shadow-[0_22px_50px_rgba(16,95,190,0.24)]"
                      : "translate-y-0 border-slate-200 shadow-[0_8px_24px_rgba(16,43,85,0.05)]"
                  }`}
                >
                  {plan.badge && (
                    <span className="absolute -top-3.5 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#facc15] px-4 py-1 text-xs font-extrabold text-[#422006] shadow-xs">
                      <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                      {plan.badge}
                    </span>
                  )}

                  {/* Header & Harga dengan Gradasi Individual */}
                  <div
                    className={`rounded-t-[calc(1.5rem-2px)] px-6 pb-5 pt-6 text-white transition-all duration-300 ease-out ${
                      plan.headerGradientClass
                    } ${
                      isElevated
                        ? "brightness-105 saturate-110 shadow-[inset_0_-1px_0_rgba(255,255,255,0.22)]"
                        : "opacity-90 saturate-95"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white">
                        <Calendar className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-lg font-extrabold leading-tight text-white">
                          {plan.duration}
                        </h3>
                        <p className="text-xs text-white/90">{plan.subtitle}</p>
                      </div>
                    </div>

                    <div className="mt-5">
                      {plan.showStrike ? (
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-white/75 line-through">
                            {plan.normalPrice}
                          </p>
                          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold text-white">
                            Promo pertama
                          </span>
                        </div>
                      ) : (
                        <p className="text-xs font-semibold text-white/85">
                          {plan.priceTopLabel || "Harga normal"}
                        </p>
                      )}
                      <p className="mt-0.5 text-3xl font-extrabold tracking-tight text-white">
                        {plan.offerPrice}
                      </p>
                      <p className="mt-1 text-xs font-medium text-white/90">
                        {plan.equivalent}
                      </p>
                    </div>
                  </div>

                  {/* Daftar Fitur & CTA */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <ul className="space-y-2.5 text-xs font-medium text-slate-700 sm:text-sm">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#0ea5a4]"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    {plan.ctaHref ? (
                      <Link
                        href={plan.ctaHref}
                        className={`mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-xl border px-4 text-sm font-bold transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal ${
                          isElevated
                            ? "border-transparent bg-gradient-to-br from-[#00D2FF] via-[#0A98FF] to-[#005CE6] text-white shadow-[0_8px_22px_rgba(0,115,255,0.28)] hover:brightness-95"
                            : "border-[#0A98FF] bg-white text-[#005CE6] hover:bg-sky-50"
                        }`}
                      >
                        {plan.ctaLabel || "Mulai Berlangganan"}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onPlanSelect?.(plan)}
                        className={`mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-xl border px-4 text-sm font-bold transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal ${
                          isElevated
                            ? "border-transparent bg-gradient-to-br from-[#00D2FF] via-[#0A98FF] to-[#005CE6] text-white shadow-[0_8px_22px_rgba(0,115,255,0.28)] hover:brightness-95"
                            : "border-[#0A98FF] bg-white text-[#005CE6] hover:bg-sky-50"
                        }`}
                      >
                        {plan.ctaLabel || "Mulai Berlangganan"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {footerNotice}
        </div>
      </div>
    </section>
  );
}
