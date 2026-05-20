"use client";

import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

interface Props {
  imeKluba: string;
  imeUporabnika: string;
  inicialke: string;
}

export default function Topbar({ imeKluba, imeUporabnika, inicialke }: Props) {
  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200 dark:bg-slate-900/90 dark:border-slate-800">
      <div className="flex items-center gap-4 px-5 py-4">
        {/* Mobile logo */}
        <Link href="/dashboard" className="flex items-center gap-3 lg:hidden">
          <Image src="/logo.png" alt="eClanarina" width={36} height={36} className="rounded-lg" />
          <span className="text-lg font-bold">eClanarina</span>
        </Link>

        <div className="flex-1" />

        <ThemeToggle />

        <Link
          href="/dashboard/profil"
          className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-700 py-1.5 pr-2 -mr-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition focus:outline-none focus:ring-4 focus:ring-brand-500/20"
          aria-label="Odpri profil"
        >
          <div className="text-right hidden sm:block">
            <div className="text-base font-semibold text-slate-900 dark:text-white">{imeKluba}</div>
            <div className="text-sm text-slate-500 dark:text-slate-400">{imeUporabnika}</div>
          </div>
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center text-base font-semibold">
            {inicialke}
          </div>
        </Link>
      </div>
    </header>
  );
}
