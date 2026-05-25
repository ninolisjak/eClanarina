"use client";

import { Users, QrCode, Mail, LayoutDashboard, FileDown } from "lucide-react";
import { useReveal, revealLeft, revealScale, revealPop } from "@/hooks/useReveal";

const features = [
  {
    icon: Users,
    title: "Evidenca članov",
    description: "Uvoz iz Excela, masovno urejanje, razvrstljiva tabela po imenu, selekciji ali statusu. Vse informacije na enem mestu.",
    tag: "Osnova",
  },
  {
    icon: QrCode,
    title: "UPN QR kode",
    description: "Vsak račun dobi svojo UPN QR kodo skladno s slovenskim bančnim standardom. En klik — prenos ali tisk.",
    tag: "Plačila",
  },
  {
    icon: Mail,
    title: "Avtomatski e-opomniki",
    description: "Dnevni opomniki za neplačane članarine grejo ven sami. Idempotentni — brez dvojnega pošiljanja.",
    tag: "Avtomatizacija",
  },
  {
    icon: LayoutDashboard,
    title: "Članski portal",
    description: "Člani si ogledajo plačila in prenesejo QR kode prek čarobne povezave — brez gesla, brez aplikacije.",
    tag: "Portal",
  },
  {
    icon: FileDown,
    title: "Izvoz Excel & PDF",
    description: "Poročila z enim klikom. Primerno za revizorje, vodstvo kluba in letne skupščine.",
    tag: "Poročila",
  },
];

export default function Features() {
  const [ref, vis] = useReveal();

  return (
    <section id="funkcije" className="py-24 bg-white" ref={ref as React.RefObject<HTMLElement>}>
      <div className="max-w-[1120px] mx-auto px-6">
        <div className="mb-14">
          <p className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#16a34a] mb-3" style={revealLeft(vis)}>
            Funkcije
          </p>
          <h2 className="font-serif text-[clamp(32px,5vw,48px)] text-gray-900 leading-[1.1]" style={revealLeft(vis, 0.05)}>
            Vse, kar klub<br/>
            <em className="italic text-[#94a3b8]">resnično potrebuje.</em>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {features.map((f, i) => {
            const Icon = f.icon;
            const isWide = i === 0;
            return (
              <div
                key={f.title}
                className={`group relative rounded-2xl border border-[#e2e8f0] bg-[#f5f5f0] hover:bg-white hover:border-[#94a3b8] hover:shadow-sm transition-all duration-250 p-6 cursor-default ${isWide ? "lg:col-span-2" : ""}`}
                style={revealScale(vis, 0.1 + i * 0.08)}
              >
                <div
                  className="w-10 h-10 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] flex items-center justify-center mb-3.5 group-hover:bg-[#bbf7d0] transition-colors"
                  style={revealPop(vis, 0.2 + i * 0.08)}
                >
                  <Icon size={18} className="text-[#16a34a]"/>
                </div>
                <div className="flex items-center gap-2 mb-1.5">
                  <h3 className="font-semibold text-gray-900 text-[15px]">{f.title}</h3>
                  <span className="text-[10px] text-[#16a34a] font-medium px-2 py-0.5 rounded bg-[#f0fdf4] border border-[#bbf7d0]">
                    {f.tag}
                  </span>
                </div>
                <p className="text-[13px] text-[#475569] leading-relaxed">{f.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
