"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/logo.png" alt="klubis.si" width={30} height={30} className="rounded-lg" />
          <span className="font-bold text-lg text-gray-900 tracking-tight">klubis.si</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link href="#funkcije" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
            Funkcionalnosti
          </Link>
          <Link href="#cenik" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
            Cenik
          </Link>
          <Link href="#" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
            O nas
          </Link>
          <Link
            href="/prijava"
            className="px-4 py-2 border border-gray-300 hover:border-gray-400 text-gray-700 font-semibold rounded-xl text-sm transition-all"
          >
            Prijava za člane
          </Link>
        </nav>

        <button
          className="md:hidden p-2 text-gray-500 hover:text-gray-900"
          onClick={() => setOpen(!open)}
          aria-label="Meni"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-gray-100 bg-white px-6 py-5 flex flex-col gap-5">
          <Link href="#funkcije" onClick={() => setOpen(false)} className="text-sm text-gray-600">Funkcionalnosti</Link>
          <Link href="#cenik" onClick={() => setOpen(false)} className="text-sm text-gray-600">Cenik</Link>
          <Link href="#" onClick={() => setOpen(false)} className="text-sm text-gray-600">O nas</Link>
          <Link
            href="/prijava"
            onClick={() => setOpen(false)}
            className="px-4 py-2.5 border border-gray-300 text-gray-700 font-semibold rounded-xl text-sm text-center"
          >
            Prijava za člane
          </Link>
        </div>
      )}
    </header>
  );
}
