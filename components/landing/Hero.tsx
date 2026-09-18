"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import DemoApp from "./DemoApp";
import SignupModal from "./SignupModal";
import { useReveal, revealLeft, revealScale, revealUp, revealPop } from "@/hooks/useReveal";

export default function Hero() {
  const [sectionRef, vis] = useReveal(0.1);
  const [pOffset, setPOffset] = useState(0);
  const [signupOpen, setSignupOpen] = useState(false);
  const demoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fn = () => {
      if (!demoRef.current) return;
      const rect = demoRef.current.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const viewCenter = window.innerHeight / 2;
      setPOffset((center - viewCenter) * 0.08);
    };
    window.addEventListener("scroll", fn, { passive: true });
    fn();
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      className="relative min-h-[88vh] flex items-center overflow-hidden bg-[#f5f5f0]"
      style={{ padding: "40px 0 60px" }}
    >
      {/* Decorative blob */}
      <div aria-hidden className="absolute top-[-80px] right-[10%] w-[420px] h-[420px] rounded-full bg-[#f0fdf4] pointer-events-none" style={{ filter:"blur(80px)", opacity:0.6 }} />

      <div className="relative max-w-[1120px] mx-auto px-6 w-full">
        <div className="grid lg:grid-cols-[1fr_1.45fr] gap-10 items-center">

          {/* Left column */}
          <div style={revealLeft(vis)}>
            <div className="mb-8 -mt-4" style={revealUp(vis, 0.02)}>
              <Image
                src="/klubis_logo_z_napisom.png"
                alt="Klubis — program za upravljanje športnih klubov in članarin"
                height={110}
                width={370}
                style={{ height: 110, width: "auto" }}
                priority
              />
            </div>
            <p className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#16a34a] mb-3" style={revealUp(vis, 0.05)}>
              Središče za športne klube
            </p>
            <h1 className="font-serif text-[clamp(36px,5.5vw,56px)] text-gray-900 leading-[1.08] mb-6" style={revealUp(vis, 0.1)}>
              Upravljanje kluba<br/>
              <em className="italic">brez</em> tajnice.
            </h1>
            <p className="text-[#475569] text-base leading-[1.7] max-w-[420px] mb-7" style={revealUp(vis, 0.2)}>
              Zamenjajte ročno administracijo za avtomatizacijo. Vodite
              evidenco članov, prejemajte plačila z UPN QR kodami in
              pošiljajte opomnike — vse v enem sistemu za le{" "}
              <strong className="text-gray-900">19 €/mesec</strong>.
            </p>
            <div className="flex flex-wrap gap-3 mb-7" style={revealUp(vis, 0.3)}>
              <button
                type="button"
                onClick={() => setSignupOpen(true)}
                className="inline-flex items-center gap-1.5 px-6 py-3 text-[14px] font-semibold text-white rounded-[14px] transition-all"
                style={{ background:"#16a34a", boxShadow:"0 4px 16px rgba(22,163,74,0.2)" }}
              >
                Začni brezplačno preizkušnjo
              </button>
              <Link
                href="#funkcije"
                className="inline-flex items-center gap-1.5 px-2 py-3 text-[14px] font-medium text-[#475569] hover:text-gray-900 transition-colors"
              >
                Poglej kako deluje <ArrowRight size={15}/>
              </Link>
            </div>
            {/* Stat pills */}
            <div className="flex flex-wrap gap-2.5">
              {[
                { num: "2 min", label: "Postavitev" },
                { num: "0 €",   label: "Skriti stroški" },
                { num: "1 mes", label: "Brezplačni preizkus" },
              ].map((s, i) => (
                <div
                  key={s.label}
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-gray-200 text-[13px]"
                  style={revealPop(vis, 0.45 + i * 0.07)}
                >
                  <strong className="text-gray-900 font-bold">{s.num}</strong>
                  <span className="w-px h-3 bg-gray-200" />
                  <span className="text-[#94a3b8]">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right column — demo */}
          <div ref={demoRef} style={{ perspective:"1200px", minWidth:0, overflow:"hidden" }}>
            <div style={{ ...revealScale(vis, 0.15), transform: vis ? `translateY(${pOffset}px)` : "scale(0.92) blur(6px)" }}>
              <DemoApp/>
            </div>
          </div>

        </div>
      </div>

      <SignupModal open={signupOpen} onClose={() => setSignupOpen(false)} />
    </section>
  );
}
