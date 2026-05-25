"use client";

import Link from "next/link";
import { Check, Rocket } from "lucide-react";
import { useReveal, revealUp, revealRight } from "@/hooks/useReveal";

const tiers = [
  {
    name: "Starter",
    price: "Brezplačno",
    priceNote: "za vedno",
    members: "do 30 članov",
    features: ["Evidenca članov", "UPN QR kode", "Excel izvoz", "1 administrator"],
    cta: "Začni brezplačno",
    href: "/registracija",
    highlighted: false,
  },
  {
    name: "Klub",
    price: "19 €",
    priceNote: "/ mesec",
    members: "do 50 članov",
    pilot: true,
    features: ["Vse iz Starter", "Avtomatski e-opomniki", "Članski portal", "PDF izvoz", "2 administratorja"],
    cta: "Začni pilot program",
    href: "/registracija",
    highlighted: true,
  },
  {
    name: "Klub+",
    price: "39 €",
    priceNote: "/ mesec",
    members: "do 150 članov",
    features: ["Vse iz Klub", "Več selekcij", "Napredna poročila", "5 administratorjev"],
    cta: "Začni z Klub+",
    href: "/registracija",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "79 €",
    priceNote: "/ mesec",
    members: "150+ članov",
    features: ["Vse iz Klub+", "Neomejene selekcije", "Prednostna podpora", "Neomejeni administratorji"],
    cta: "Kontaktirajte nas",
    href: "/registracija",
    highlighted: false,
  },
];

export default function Pricing() {
  const [ref, vis] = useReveal();

  return (
    <section id="cenik" className="py-24 bg-[#f5f5f0]" ref={ref as React.RefObject<HTMLElement>}>
      <div className="max-w-[1120px] mx-auto px-6">
        <div className="mb-14">
          <p className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#16a34a] mb-3" style={revealUp(vis)}>
            Cenik
          </p>
          <h2 className="font-serif text-[clamp(32px,5vw,48px)] text-gray-900 leading-[1.1]" style={revealUp(vis, 0.05)}>
            Pregleden in<br/>
            <em className="italic text-[#94a3b8]">brez presenečenj.</em>
          </h2>
        </div>

        {/* Pilot callout */}
        <div
          className="mb-6 rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center gap-4"
          style={revealRight(vis, 0.1)}
        >
          <div className="w-10 h-10 rounded-xl bg-[#bbf7d0] border border-[#16a34a] flex items-center justify-center shrink-0 text-[#15803d]">
            <Rocket size={18}/>
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-900 text-[13px]">Pilot program za nove klube</p>
            <p className="text-[#475569] text-[13px] mt-0.5">
              Registrirajte se in dobite <strong className="text-gray-900">1 mesec neomejenega dostopa</strong> do
              vseh funkcij — brez kreditne kartice, brez obvez.
            </p>
          </div>
          <Link
            href="/registracija"
            className="shrink-0 px-5 py-2 font-semibold rounded-[14px] text-[13px] text-white transition-all"
            style={{ background: "#16a34a", boxShadow: "0 4px 16px rgba(22,163,74,0.2)" }}
          >
            Pridruži se →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {tiers.map((tier, i) => (
            <div
              key={tier.name}
              className={`relative rounded-2xl border p-7 flex flex-col transition-all ${
                tier.highlighted
                  ? "border-[#bbf7d0] bg-white shadow-[0_4px_24px_rgba(22,163,74,0.08)]"
                  : "border-[#e2e8f0] bg-white hover:border-[#94a3b8] hover:shadow-sm"
              }`}
              style={revealUp(vis, 0.2 + i * 0.1)}
            >
              {tier.highlighted && (
                <div className="absolute -top-[10px] left-5">
                  <span className="px-3 py-1 rounded-full text-[9px] font-bold tracking-[0.06em] uppercase text-white" style={{ background: "#16a34a" }}>
                    Priporočeno
                  </span>
                </div>
              )}

              {(tier as typeof tier & { pilot?: boolean }).pilot && (
                <div className="mb-2 mt-1">
                  <span className="text-[10px] font-bold text-[#16a34a] uppercase tracking-[0.06em]">
                    1 mes brezplačno ↗
                  </span>
                </div>
              )}

              <p className="font-semibold text-gray-900 text-[15px] mb-2">{tier.name}</p>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-[28px] font-bold text-gray-900">{tier.price}</span>
                <span className="text-[13px] text-[#94a3b8]">{tier.priceNote}</span>
              </div>
              <p className="text-[12px] text-[#94a3b8] mb-5">{tier.members}</p>

              <ul className="space-y-2 flex-1 mb-5">
                {tier.features.map(f => (
                  <li key={f} className="flex items-start gap-1.5 text-[13px] text-[#475569]">
                    <Check size={13} className="text-[#16a34a] shrink-0 mt-0.5"/>
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href={tier.href}
                className={`block text-center px-4 py-2.5 rounded-[14px] font-semibold text-[13px] transition-all ${
                  tier.highlighted
                    ? "text-white"
                    : "border border-[#e2e8f0] text-[#475569] hover:text-gray-900 hover:border-[#94a3b8]"
                }`}
                style={tier.highlighted ? { background: "#16a34a", boxShadow: "0 4px 16px rgba(22,163,74,0.2)" } : {}}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>

        <p className="text-center text-[12px] text-[#94a3b8] mt-6" style={revealUp(vis, 0.6)}>
          Brez skritih stroškov. Kadarkoli odpovejte.
        </p>
      </div>
    </section>
  );
}
