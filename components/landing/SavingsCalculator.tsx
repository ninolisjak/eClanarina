"use client";

import { useState, useEffect } from "react";
import { useReveal, revealLeft, revealRight } from "@/hooks/useReveal";

export default function SavingsCalculator() {
  const [ref, vis] = useReveal();
  const [settled, setSettled] = useState(false);
  const [secretaryCost, setSecretaryCost] = useState(100);

  useEffect(() => {
    if (!vis) return;
    // Remove transform/transition after animation completes so the range input
    // inside isn't affected by a transformed ancestor (causes thumb twitching).
    const t = setTimeout(() => setSettled(true), 900);
    return () => clearTimeout(t);
  }, [vis]);
  const plan = 19;
  const savingsPerMonth = Math.max(0, secretaryCost - plan);
  const savingsPerYear = savingsPerMonth * 12;
  const pct = secretaryCost > 0 ? Math.round((savingsPerYear / (secretaryCost * 12)) * 100) : 0;
  const hoursPerMonth = secretaryCost > 0 ? Math.round(secretaryCost / 100 * 10) : 0;
  const hoursPerYear = hoursPerMonth * 12;

  return (
    <section className="py-24 bg-[#f5f5f0]" ref={ref as React.RefObject<HTMLElement>}>
      <div className="max-w-[1120px] mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">

          {/* Left — copy */}
          <div style={revealLeft(vis)}>
            <p className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#16a34a] mb-3">
              Kalkulator prihrankov
            </p>
            <h2 className="font-serif text-[clamp(32px,5vw,48px)] text-gray-900 leading-[1.1] mb-5">
              Koliko vas stane<br/>
              <em className="italic text-[#94a3b8]">administracija?</em>
            </h2>
            <p className="text-[16px] text-[#475569] leading-[1.7]">
              Prilagodite znesek in preverite, koliko prihranite z zamenjavo ročnega dela z klubis.si.
            </p>
          </div>

          {/* Right — calculator */}
          <div
            className="rounded-2xl border border-[#e2e8f0] bg-white p-8"
            style={settled
              ? { boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }
              : { ...revealRight(vis, 0.15), boxShadow: "0 2px 12px rgba(0,0,0,0.04)" }
            }
          >
            {/* Slider row */}
            <div className="flex justify-between items-baseline mb-3.5">
              <label className="text-[13px] text-[#94a3b8]">Mesečni strošek tajnice</label>
              <span className="text-[22px] font-bold text-gray-900 tabular-nums">{secretaryCost} €</span>
            </div>
            <input
              type="range"
              min={0}
              max={500}
              step={10}
              value={secretaryCost}
              onChange={e => setSecretaryCost(Number(e.target.value))}
              className="lp-range"
            />
            <div className="flex justify-between text-[11px] text-[#94a3b8] mt-1">
              <span>0 €</span>
              <span className="flex items-center gap-1.5">
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-700 font-medium">
                  100 €+ tipično za tajnico
                </span>
                500 €/mes
              </span>
            </div>

            {/* Result cards */}
            <div className="grid grid-cols-4 gap-2.5 my-5">
              <div className="rounded-xl bg-[#f5f5f0] border border-[#e2e8f0] p-3.5 text-center">
                <p className="text-[9px] text-[#94a3b8] mb-1.5 uppercase tracking-[0.06em] font-semibold">Zdaj</p>
                <p className="text-[18px] font-bold text-[#94a3b8] whitespace-nowrap">{secretaryCost} €</p>
                <p className="text-[10px] text-[#94a3b8] mt-1">/ mesec</p>
              </div>
              <div className="rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] p-3.5 text-center">
                <p className="text-[9px] text-[#16a34a] mb-1.5 uppercase tracking-[0.06em] font-semibold">klubis.si</p>
                <p className="text-[18px] font-bold text-[#15803d] whitespace-nowrap">{plan} €</p>
                <p className="text-[10px] text-[#16a34a] mt-1">/ mesec</p>
              </div>
              <div className="rounded-xl bg-[#f5f5f0] border border-[#e2e8f0] p-3.5 text-center">
                <p className="text-[9px] text-[#94a3b8] mb-1.5 uppercase tracking-[0.06em] font-semibold">Prihranek</p>
                <p className="text-[18px] font-bold text-gray-900 whitespace-nowrap">{savingsPerYear} €</p>
                <p className="text-[10px] text-[#94a3b8] mt-1">/ leto</p>
              </div>
              <div className="rounded-xl bg-[#f5f5f0] border border-[#e2e8f0] p-3.5 text-center">
                <p className="text-[9px] text-[#94a3b8] mb-1.5 uppercase tracking-[0.06em] font-semibold">Čas</p>
                <p className="text-[18px] font-bold text-gray-900 whitespace-nowrap">{hoursPerYear}h</p>
                <p className="text-[10px] text-[#94a3b8] mt-1">/ leto</p>
              </div>
            </div>

            {savingsPerYear > 0 ? (
              <div className="rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] px-5 py-3.5 text-[13px] text-[#15803d]">
                Prihranite <strong>{pct}%</strong> stroškov administracije — to je{" "}
                <strong>{savingsPerYear} €</strong> in <strong>~{hoursPerYear} ur</strong> časa letno.
              </div>
            ) : (
              <div className="rounded-xl bg-[#f5f5f0] border border-[#e2e8f0] px-5 py-3.5 text-[13px] text-[#94a3b8] text-center">
                Postavite znesek nad 19 € za prikaz prihranka.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
