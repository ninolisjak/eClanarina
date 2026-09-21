"use client";

import { ArrowRight } from "lucide-react";
import { useReveal, revealUp, revealPop } from "@/hooks/useReveal";

const steps = [
  {
    num: "01",
    title: "Prijavite klub",
    desc: "Izpolnite prijavo v 2 minutah. Brez nameščanja, brez kreditne kartice. Prijavo pregledamo in vam pošljemo povezavo za prvo prijavo.",
  },
  {
    num: "02",
    title: "Dodajte člane",
    desc: "Uvozite iz Excela ali dodajte ročno. Sistem samodejno razvrsti po selekcijah in vpiše v evidenco.",
  },
  {
    num: "03",
    title: "Avtomatizirajte",
    desc: "UPN QR kode, samodejni e-opomniki in poročila z enim klikom. Vi se ukvarjate s športom.",
  },
];

export default function HowItWorks() {
  const [ref, vis] = useReveal();

  return (
    <section
      id="kako-deluje"
      ref={ref as React.RefObject<HTMLElement>}
      className="py-24 bg-[#f5f5f0]"
    >
      <div className="max-w-[1120px] mx-auto px-6">
        <p className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#16a34a] mb-3" style={revealUp(vis)}>
          Kako deluje
        </p>
        <h2
          className="font-serif text-[clamp(32px,5vw,48px)] text-gray-900 leading-[1.1] mb-12"
          style={revealUp(vis, 0.05)}
        >
          Trije koraki do<br/>
          <em className="italic text-[#94a3b8]">urejenega kluba.</em>
        </h2>

        <div className="relative">
          {/* Connecting line */}
          <div
            aria-hidden
            className="absolute top-[60px] left-[80px] right-[80px] hidden lg:block h-[2px] rounded-sm"
            style={{
              background: "linear-gradient(90deg,#16a34a,#bbf7d0,#16a34a)",
              opacity: 0.2,
              transform: vis ? "scaleX(1)" : "scaleX(0)",
              transformOrigin: "left",
              transition: "transform 1s cubic-bezier(0.16,1,0.3,1) 0.3s",
            }}
          />

          <div className="grid sm:grid-cols-3 gap-6">
            {steps.map((s, i) => (
              <div
                key={s.num}
                className="relative bg-white border border-[#e2e8f0] rounded-2xl p-8"
                style={revealUp(vis, 0.15 + i * 0.15)}
              >
                <div
                  className="font-serif text-[42px] text-[#16a34a] leading-none mb-4"
                  style={{ ...revealPop(vis, 0.2 + i * 0.15), opacity: vis ? 0.25 : 0 }}
                >
                  {s.num}
                </div>
                <h3 className="text-[17px] font-bold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-[14px] text-[#475569] leading-relaxed">{s.desc}</p>
                {i < steps.length - 1 && (
                  <div
                    className="absolute right-[-18px] top-1/2 -translate-y-1/2 text-[#94a3b8] z-10 hidden lg:block"
                    style={{ opacity: vis ? 0.4 : 0, transition: `opacity 0.5s ease ${0.6 + i * 0.15}s` }}
                  >
                    <ArrowRight size={20}/>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
