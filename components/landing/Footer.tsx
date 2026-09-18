import Image from "next/image";
import Link from "next/link";
import { Shield } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white py-12">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-10 mb-10">
          <div>
            <Link href="/" className="flex items-center gap-2.5 mb-3">
              <Image src="/logo.png" alt="klubis.si" width={26} height={26} className="rounded-md" />
              <span className="font-semibold text-gray-900">klubis.si</span>
            </Link>
            <p className="text-sm text-gray-400 max-w-xs leading-relaxed">
              Program za upravljanje športnih klubov in društev: evidenca članov, članarine, UPN QR položnice in opomniki. Za nogometne, košarkarske, rokometne in vse ostale klube v Sloveniji.
            </p>
          </div>

          <nav className="flex flex-wrap gap-x-10 gap-y-3 text-sm">
            {[
              { label: "Funkcije", href: "#funkcije" },
              { label: "Za koga", href: "#za-koga" },
              { label: "Cenik", href: "#cenik" },
              { label: "Prijava", href: "/prijava" },
              { label: "Registracija", href: "/registracija" },
              { label: "Pogoji uporabe", href: "/pogoji" },
              { label: "Zasebnost", href: "/zasebnost" },
            ].map((l) => (
              <Link key={l.label} href={l.href} className="text-gray-400 hover:text-gray-700 transition-colors">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="border-t border-gray-100 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-xs text-gray-400">© 2026 klubis.si</p>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Shield size={12} className="text-brand-500 shrink-0" />
            Podatki shranjeni v EU · Skladno z GDPR
          </div>
        </div>
      </div>
    </footer>
  );
}
