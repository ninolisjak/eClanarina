import Link from "next/link";
import { Check, Rocket } from "lucide-react";

const tiers = [
  {
    name: "Starter",
    price: "Brezplačno",
    priceNote: "za vedno",
    members: "do 30 članov",
    features: ["Evidenca članov", "UPN QR kode", "Excel izvoz", "1 administrator"],
    cta: "Začni brezplačno",
    href: "/registracija",
    highlighted: false,
  },
  {
    name: "Klub",
    price: "19 €",
    priceNote: "/ mesec",
    members: "do 50 članov",
    pilot: true,
    features: [
      "Vse iz Starter",
      "Avtomatski e-opomniki",
      "Članski portal",
      "PDF izvoz",
      "2 administratorja",
    ],
    cta: "Začni pilot program",
    href: "/registracija",
    highlighted: true,
  },
  {
    name: "Klub+",
    price: "39 €",
    priceNote: "/ mesec",
    members: "do 150 članov",
    features: ["Vse iz Klub", "Več selekcij", "Napredna poročila", "5 administratorjev"],
    cta: "Začni z Klub+",
    href: "/registracija",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "79 €",
    priceNote: "/ mesec",
    members: "150+ članov",
    features: [
      "Vse iz Klub+",
      "Neomejene selekcije",
      "Prednostna podpora",
      "Neomejeni administratorji",
    ],
    cta: "Kontaktirajte nas",
    href: "/registracija",
    highlighted: false,
  },
];

export default function Pricing() {
  return (
    <section id="cenik" className="py-24 bg-[#f5f5f0]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-16">
          <p className="text-xs font-semibold tracking-widest uppercase text-brand-600 mb-4">
            Cenik
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl text-gray-900 leading-tight">
            Pregleden in
            <br />
            <em className="italic text-gray-400">brez presenečenj.</em>
          </h2>
        </div>

        {/* Pilot callout */}
        <div className="mb-8 rounded-2xl border border-brand-200 bg-brand-50 px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-brand-100 border border-brand-200 flex items-center justify-center shrink-0">
            <Rocket size={18} className="text-brand-600" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-900 text-sm">Pilot program za nove klube</p>
            <p className="text-gray-500 text-sm mt-0.5">
              Registrirajte se in dobite <strong className="text-gray-700">1 mesec neomejenega dostopa</strong> do
              vseh funkcij — brez kreditne kartice, brez obvez.
            </p>
          </div>
          <Link
            href="/registracija"
            className="shrink-0 px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl text-sm transition-all"
          >
            Pridruži se →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`relative rounded-2xl border p-6 flex flex-col transition-all ${
                tier.highlighted
                  ? "border-brand-300 bg-white ring-1 ring-brand-200 shadow-md shadow-brand-100"
                  : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
              }`}
            >
              {tier.highlighted && (
                <div className="absolute -top-3 left-5">
                  <span className="px-2.5 py-1 rounded-full bg-brand-500 text-white text-[10px] font-semibold tracking-wide uppercase">
                    Priporočeno
                  </span>
                </div>
              )}

              {tier.pilot && (
                <div className="mb-4 mt-1">
                  <span className="text-[10px] font-semibold text-brand-600 uppercase tracking-widest">
                    1 mes brezplačno ↗
                  </span>
                </div>
              )}

              <p className="font-semibold text-gray-900 text-base mb-2">{tier.name}</p>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-3xl font-bold text-gray-900">{tier.price}</span>
                <span className="text-sm text-gray-400">{tier.priceNote}</span>
              </div>
              <p className="text-xs text-gray-400 mb-6">{tier.members}</p>

              <ul className="space-y-2.5 flex-1 mb-6">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-500">
                    <Check size={13} className="text-brand-500 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href={tier.href}
                className={`block text-center px-4 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  tier.highlighted
                    ? "bg-brand-500 hover:bg-brand-600 text-white shadow-lg shadow-brand-500/20"
                    : "border border-gray-200 text-gray-500 hover:text-gray-900 hover:border-gray-300"
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-gray-400 mt-8">
          Brez skritih stroškov. Kadarkoli odpovejte.
        </p>
      </div>
    </section>
  );
}
