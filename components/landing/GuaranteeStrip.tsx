"use client";

import { ShieldCheck } from "lucide-react";

export default function GuaranteeStrip() {
  return (
    <div className="bg-[#f0fdf4] border-y border-[#bbf7d0]">
      <div className="max-w-[1120px] mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left">
        <div className="w-10 h-10 rounded-xl bg-[#bbf7d0] border border-[#16a34a] text-[#15803d] flex items-center justify-center flex-shrink-0">
          <ShieldCheck size={18} />
        </div>
        <div>
          <span className="block text-[14px] font-semibold text-[#0f172a]">
            30-dnevna garancija vračila denarja
          </span>
          <span className="text-[13px] text-[#475569]">
            Ni všeč? Vrnemo vam denar brez vprašanj v prvih 30 dneh.
          </span>
        </div>
      </div>
    </div>
  );
}
