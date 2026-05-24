"use client";

import { useState } from "react";

export default function SavingsCalculator() {
  const [secretaryCost, setSecretaryCost] = useState(100); // default: typical secretary cost
  const plan = 19;
  const savingsPerMonth = Math.max(0, secretaryCost - plan);
  const savingsPerYear = savingsPerMonth * 12;
  const pct = secretaryCost > 0 ? Math.round((savingsPerYear / (secretaryCost * 12)) * 100) : 0;

  return (
    <section className="py-24 bg-[#f5f5f0]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left — copy */}
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-brand-600 mb-4">
              Kalkulator prihrankov
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl text-gray-900 leading-tight mb-6">
              Koliko vas stane
              <br />
              <em className="italic text-gray-400">administracija?</em>
            </h2>
            <p className="text-gray-500 text-lg leading-relaxed">
              Prilagodite znesek in preverite, koliko prihranite z
              zamenjavo ročnega dela z klubis.si.
            </p>
          </div>

          {/* Right — calculator */}
          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-8">
            {/* Slider */}
            <div className="mb-8">
              <div className="flex justify-between items-baseline mb-4">
                <label className="text-sm text-gray-500">
                  Mesečni strošek tajnice
                </label>
                <span className="text-2xl font-bold text-gray-900 tabular-nums">
                  {secretaryCost} €
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={500}
                step={10}
                value={secretaryCost}
                onChange={(e) => setSecretaryCost(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-200 rounded-full appearance-none cursor-pointer accent-brand-500"
              />
              <div className="flex justify-between text-[11px] text-gray-400 mt-2">
                <span>0 €</span>
                <span className="flex items-center gap-1">
                  <span className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-600 font-medium">100 €+ tipično za tajnico</span>
                  <span>500 €/mes</span>
                </span>
              </div>
            </div>

            {/* Results */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 text-center">
                <p className="text-[10px] text-gray-400 mb-2 uppercase tracking-wider">Zdaj</p>
                <p className="text-xl font-bold text-gray-500">{secretaryCost} €</p>
                <p className="text-[10px] text-gray-400 mt-1">/ mesec</p>
              </div>
              <div className="rounded-xl bg-brand-50 border border-brand-100 p-4 text-center">
                <p className="text-[10px] text-brand-600 mb-2 uppercase tracking-wider">klubis.si</p>
                <p className="text-xl font-bold text-brand-600">{plan} €</p>
                <p className="text-[10px] text-brand-400 mt-1">/ mesec</p>
              </div>
              <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 text-center">
                <p className="text-[10px] text-gray-400 mb-2 uppercase tracking-wider">Prihranek</p>
                <p className="text-xl font-bold text-gray-900">{savingsPerYear} €</p>
                <p className="text-[10px] text-gray-400 mt-1">/ leto</p>
              </div>
            </div>

            {savingsPerYear > 0 ? (
              <div className="rounded-xl bg-brand-50 border border-brand-100 px-5 py-4 text-sm text-brand-700">
                Prihranite <strong>{pct}%</strong> stroškov administracije — to je{" "}
                <strong>{savingsPerYear} €</strong> letno.
              </div>
            ) : (
              <div className="rounded-xl bg-gray-50 border border-gray-200 px-5 py-4 text-sm text-gray-400 text-center">
                Postavite znesek nad 19 € za prikaz prihranka.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
