import Link from "next/link";
import { CLUB_TYPES } from "@/lib/seo";

/**
 * "Za koga" section — server-rendered, no animations, so crawlers get the
 * sport-type keywords (nogometni klub, košarkarski klub, društvo …) in plain HTML.
 */
export default function ForWhom() {
  return (
    <section id="za-koga" className="py-24 bg-white border-t border-[#e2e8f0]">
      <div className="max-w-[1120px] mx-auto px-6">
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-12 items-start">
          <div>
            <p className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#16a34a] mb-3">
              Za koga
            </p>
            <h2 className="font-serif text-[clamp(32px,5vw,48px)] text-gray-900 leading-[1.1] mb-6">
              Za vsak športni klub<br/>
              <em className="italic text-[#94a3b8]">in vsako društvo.</em>
            </h2>
            <p className="text-[15px] text-[#475569] leading-[1.75] mb-4">
              Klubis je program za <strong className="text-gray-900">upravljanje športnih klubov</strong> in
              društev v Sloveniji. Ne glede na to, ali vodite nogometni klub s petimi mladinskimi
              selekcijami ali planinsko društvo s sto člani — evidenca članov, obračun članarin in
              UPN QR položnice delujejo enako.
            </p>
            <p className="text-[15px] text-[#475569] leading-[1.75] mb-8">
              Zamenja Excel tabele, ročno pisanje položnic in klicanje neplačnikov. Predsednik,
              tajnik in blagajnik imajo vsak trenutek pregled nad tem, kdo je član, kdo je plačal
              in komu je treba poslati opomnik.
            </p>
            <Link
              href="/registracija"
              className="inline-flex items-center gap-1.5 px-6 py-3 text-[14px] font-semibold text-white rounded-[14px] transition-all"
              style={{ background: "#16a34a", boxShadow: "0 4px 16px rgba(22,163,74,0.2)" }}
            >
              Registrirajte svoj klub →
            </Link>
          </div>

          <ul className="grid sm:grid-cols-2 gap-2.5" aria-label="Vrste klubov in društev">
            {CLUB_TYPES.map((c) => (
              <li
                key={c.slug}
                className="flex items-center gap-3 rounded-xl border border-[#e2e8f0] bg-[#f5f5f0] px-4 py-3 text-[14px] text-gray-900"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] shrink-0" aria-hidden />
                {c.name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
