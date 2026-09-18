"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const fn = () => {
      setScrolled(window.scrollY > 20);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(h > 0 ? (window.scrollY / h) * 100 : 0);
    };
    window.addEventListener("scroll", fn, { passive: true });
    fn();
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <header
      className="sticky top-0 z-50 overflow-hidden transition-all duration-200"
      style={{
        background: "rgba(245,245,240,0.92)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: scrolled ? "1px solid #e2e8f0" : "1px solid transparent",
      }}
    >
      {/* Scroll progress bar */}
      <div
        aria-hidden
        className="absolute top-0 left-0 h-[2px] bg-[#16a34a] transition-[width] duration-100 z-10"
        style={{ width: `${scrollPct}%` }}
      />

      <div className="max-w-[1120px] mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center" style={{ opacity: scrolled ? 1 : 0, pointerEvents: scrolled ? "auto" : "none", transition: "opacity 0.3s" }}>
          <Image
            src="/klubis_logo_z_napisom.png"
            alt="Klubis — upravljanje športnih klubov"
            height={64}
            width={215}
            style={{ height: 64, width: "auto" }}
            priority
          />
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link href="#funkcije" className="text-[14px] text-[#475569] hover:text-gray-900 transition-colors">
            Funkcionalnosti
          </Link>
          <Link href="#kako-deluje" className="text-[14px] text-[#475569] hover:text-gray-900 transition-colors">
            Kako deluje
          </Link>
          <Link href="#cenik" className="text-[14px] text-[#475569] hover:text-gray-900 transition-colors">
            Cenik
          </Link>
          <Link
            href="/prijava"
            className="px-[18px] py-2 border border-[#e2e8f0] hover:border-[#94a3b8] text-[#475569] hover:text-gray-900 font-semibold rounded-xl text-[14px] transition-all"
          >
            Prijava za člane
          </Link>
        </nav>

        <button
          className="md:hidden p-2 text-[#475569] hover:text-gray-900"
          onClick={() => setOpen(!open)}
          aria-label="Meni"
        >
          {open ? <X size={22}/> : <Menu size={22}/>}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#e2e8f0] bg-[rgba(245,245,240,0.98)] px-6 py-5 flex flex-col gap-4">
          <Link href="#funkcije"   onClick={() => setOpen(false)} className="text-[14px] text-[#475569]">Funkcionalnosti</Link>
          <Link href="#kako-deluje" onClick={() => setOpen(false)} className="text-[14px] text-[#475569]">Kako deluje</Link>
          <Link href="#cenik"      onClick={() => setOpen(false)} className="text-[14px] text-[#475569]">Cenik</Link>
          <Link href="/prijava"    onClick={() => setOpen(false)} className="px-4 py-2.5 border border-[#e2e8f0] text-[#475569] font-semibold rounded-xl text-[14px] text-center">
            Prijava za člane
          </Link>
        </div>
      )}
    </header>
  );
}
