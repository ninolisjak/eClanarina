"use client";

import { useState, useRef, useEffect } from "react";
import { useReveal, revealUp } from "@/hooks/useReveal";
import { faqs } from "./faq-data";

function FAQItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (bodyRef.current) setHeight(bodyRef.current.scrollHeight);
  }, [a]);

  return (
    <div className="border-b border-[#e2e8f0]">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 py-5 text-left"
      >
        <span className="text-[15px] font-semibold text-gray-900">{q}</span>
        <span
          className="text-[#16a34a] text-xl font-light shrink-0 transition-transform duration-300"
          style={{ transform: open ? "rotate(45deg)" : "rotate(0deg)" }}
          aria-hidden
        >
          +
        </span>
      </button>
      <div
        style={{
          maxHeight: open ? height : 0,
          overflow: "hidden",
          transition: "max-height 0.35s cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <div ref={bodyRef} className="pb-5 text-[14px] text-[#475569] leading-relaxed">
          {a}
        </div>
      </div>
    </div>
  );
}

export default function FAQ() {
  const [ref, vis] = useReveal();
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <section
      ref={ref as React.RefObject<HTMLElement>}
      className="py-24 bg-[#f5f5f0]"
    >
      <div className="max-w-[1120px] mx-auto px-6">
        <div className="max-w-[720px] mx-auto">
          <p className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#16a34a] mb-3" style={revealUp(vis)}>
            Pogosta vprašanja
          </p>
          <h2
            className="font-serif text-[clamp(32px,5vw,48px)] text-gray-900 leading-[1.1] mb-12"
            style={revealUp(vis, 0.05)}
          >
            Odgovori na vaša<br/>
            <em className="italic text-[#94a3b8]">vprašanja.</em>
          </h2>

          <div style={revealUp(vis, 0.1)}>
            {faqs.map((faq, i) => (
              <FAQItem
                key={i}
                q={faq.q}
                a={faq.a}
                open={openIdx === i}
                onToggle={() => setOpenIdx(openIdx === i ? null : i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
