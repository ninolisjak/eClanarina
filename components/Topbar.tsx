"use client";

import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

interface Props {
  imeKluba: string;
  imeUporabnika: string;
  inicialke: string;
  vlogaLabel?: string;
}

export default function Topbar({ imeKluba, imeUporabnika, inicialke, vlogaLabel }: Props) {
  return (
    <header className="sticky top-0 z-20
                       bg-white/90 backdrop-blur border-b border-navy-100
                       dark:bg-dc-700/95 dark:border-dc-900">
      <div className="flex items-center gap-4 px-5 py-4">
        {/* Mobile logo */}
        <Link href="/dashboard" className="flex items-center gap-3 lg:hidden">
          <Image src="/eclanarina_logo_nobg.png" alt="eClanarina" width={36} height={36} className="w-9 h-9 object-contain shrink-0" />
          <span className="text-lg font-bold text-navy-900 dark:text-dc-50">eClanarina</span>
        </Link>

        <div className="flex-1" />

        <ThemeToggle />

        <Link
          href="/dashboard/profil"
          data-tour="profil"
          className="flex items-center gap-3 pl-4 py-1.5 pr-2 -mr-2 rounded-xl transition
                     border-l border-navy-100 dark:border-dc-900
                     hover:bg-navy-50 dark:hover:bg-dc-500
                     focus:outline-none focus:ring-4 focus:ring-brand-500/20"
          aria-label="Odpri profil"
        >
          <div className="text-right hidden sm:block">
            <div className="text-base font-semibold text-navy-900 dark:text-dc-50">{imeKluba}</div>
            <div className="text-sm text-navy-400 dark:text-dc-200">
              {imeUporabnika}{vlogaLabel ? ` · ${vlogaLabel}` : ""}
            </div>
          </div>
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-500 to-brand-700
                          text-white grid place-items-center text-base font-semibold">
            {inicialke}
          </div>
        </Link>
      </div>
    </header>
  );
}
