"use client";

import { useEffect, useState } from "react";
import PricingCardsGrid from "@/components/elearning/pricing-cards-grid";
import FloatingSubscriptionCheckoutModal from "@/components/elearning/floating-subscription-checkout-modal";

const DEFAULT_PLANS = [
  {
    id: "12-bulan",
    duration: "12 bulan",
    durationMonths: 12,
    subtitle: "Paket Video E-Learning",
    normalPriceIdr: 4200000,
    promoPriceIdr: 179000,
    featured: false,
    badge: null,
    headerGradientClass: "bg-gradient-to-br from-[#3678E8] to-[#8BB8FF]",
    features: [
      "1400+ Materi Video",
      "1400+ Modul Praktik Portfolio",
      "Sertifikat di Tiap Materi",
      "Grup Komunitas",
      "FREE 6-12x Webinar Series",
      "Diskon untuk Bootcamp",
    ],
  },
  {
    id: "6-bulan",
    duration: "6 bulan",
    durationMonths: 6,
    subtitle: "Paket Video E-Learning",
    normalPriceIdr: 2100000,
    promoPriceIdr: 99000,
    featured: true,
    badge: "Paling Hemat",
    headerGradientClass: "bg-gradient-to-br from-[#104A9B] to-[#2788E8]",
    features: [
      "1400+ Materi Video",
      "1400+ Modul Praktik Portfolio",
      "Sertifikat di Tiap Materi",
      "Grup Komunitas",
      "FREE 6-12x Webinar Series",
      "Diskon untuk Bootcamp",
    ],
  },
  {
    id: "1-bulan",
    duration: "1 bulan",
    durationMonths: 1,
    subtitle: "Paket Video E-Learning",
    normalPriceIdr: 350000,
    promoPriceIdr: 29000,
    featured: false,
    badge: null,
    headerGradientClass: "bg-gradient-to-br from-[#079B9B] to-[#55C9C1]",
    features: [
      "1400+ Materi Video",
      "1400+ Modul Praktik Portfolio",
      "Sertifikat di Tiap Materi",
      "Grup Komunitas",
    ],
  },
];

function formatIdr(amount) {
  return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
}

function formatEquivalent(priceIdr, durationMonths) {
  if (durationMonths === 1) {
    return `Setara ${formatIdr(Math.round(priceIdr / 4))} / minggu`;
  }
  return `Setara ${formatIdr(Math.round(priceIdr / durationMonths))} / bulan`;
}

export default function ProgramPricingSection() {
  const [promoEligible, setPromoEligible] = useState(true);
  const [serverPlansBySlug, setServerPlansBySlug] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    let active = true;
    fetch("/api/subscriptions/plans", { credentials: "same-origin", cache: "no-store" })
      .then((res) => res.json().catch(() => null))
      .then((payload) => {
        if (!active || !payload?.success || !payload?.data) return;
        setPromoEligible(Boolean(payload.data.promoEligible));
        const map = {};
        for (const plan of payload.data.plans || []) {
          map[plan.slug] = plan;
        }
        setServerPlansBySlug(map);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const plans = DEFAULT_PLANS.map((plan) => {
    const serverPlan = serverPlansBySlug?.[plan.id];
    const durationMonths = serverPlan ? Number(serverPlan.durationMonths) : plan.durationMonths;
    const normalPriceIdr = serverPlan ? serverPlan.normalPriceIdr : plan.normalPriceIdr;
    const promoPriceIdr = serverPlan ? serverPlan.promoPriceIdr : plan.promoPriceIdr;
    const effectivePriceIdr = promoEligible ? promoPriceIdr : normalPriceIdr;
    return {
      ...plan,
      slug: plan.id,
      durationMonths,
      duration: `${durationMonths} bulan`,
      subtitle: serverPlan?.subtitle || plan.subtitle,
      badge: serverPlan ? serverPlan.badgeText || null : plan.badge,
      featured: serverPlan ? Boolean(serverPlan.isFeatured) : plan.featured,
      normalPriceIdr,
      effectivePriceIdr,
      normalPrice: formatIdr(normalPriceIdr),
      offerPrice: formatIdr(effectivePriceIdr),
      equivalent: formatEquivalent(effectivePriceIdr, durationMonths),
      showStrike: promoEligible,
      ctaLabel: "Mulai Berlangganan",
    };
  });

  return (
    <>
      <PricingCardsGrid
        sectionId="paket-langganan"
        title="Langganan Sekarang dan Jadi Lebih Hebat"
        subtitle="Langganan bulanan untuk akses semua materi, tanpa batas. Makin lama, makin hemat dan untung banyak."
        plans={plans}
        defaultFeaturedId="6-bulan"
        onPlanSelect={(plan) => setSelectedPlan(plan)}
      />

      <FloatingSubscriptionCheckoutModal
        mode="program-subscription"
        plan={selectedPlan}
        isOpen={Boolean(selectedPlan)}
        onClose={() => setSelectedPlan(null)}
      />
    </>
  );
}
