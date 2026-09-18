import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pogodba o obdelavi osebnih podatkov (DPA)",
  description: "Pogoji obdelave osebnih podatkov med klubom (upravljavcem) in Klubis (obdelovalcem).",
  alternates: { canonical: "https://klubis.si/dpa" },
};

export default function DpaPage() {
  return (
    <div style={{ background: "#f5f5f0" }} className="min-h-screen">
      <Navbar />
      <main className="max-w-[760px] mx-auto px-6 py-16">
        <h1 className="font-serif text-[36px] text-gray-900 mb-2">
          Pogodba o obdelavi osebnih podatkov (DPA)
        </h1>
        <p className="text-[13px] text-[#94a3b8] mb-10">Zadnja posodobitev: 23. 7. 2026</p>

        <div className="space-y-8 text-[15px] text-[#475569] leading-[1.75]">
          <section>
            <p>
              Ta Pogodba o obdelavi osebnih podatkov ("DPA") je sklenjena med Klubom, ki
              uporablja Storitev klubis.si kot <strong>upravljavec</strong> osebnih
              podatkov svojih članov, in klubis.si kot <strong>obdelovalcem</strong>, v
              skladu s členom 28 Splošne uredbe o varstvu podatkov (GDPR). Z uporabo
              Storitve Klub sprejme to DPA; ločeno podpisovanje ni potrebno, razen če
              Klub to izrecno zahteva.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">1. Predmet in trajanje</h2>
            <p>
              Obdelovalec obdeluje osebne podatke članov v imenu Upravljavca izključno za
              namen zagotavljanja Storitve (upravljanje članstva, obračun članarin,
              izdaja UPN plačilnih nalogov, opomniki, samopostrežni portal). Obdelava
              traja ves čas trajanja uporabe Storitve s strani Kluba.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">
              2. Vrste podatkov in kategorije posameznikov
            </h2>
            <p>
              Predmet obdelave so osebni podatki članov Kluba: ime, priimek, e-pošta,
              telefon, status članstva, sekcija, zgodovina plačil ter podatki
              predstavnikov Kluba, ki uporabljajo Storitev.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">3. Obveznosti obdelovalca</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Podatke obdeluje izključno po dokumentiranih navodilih Upravljavca, razen če zakon zahteva drugače.</li>
              <li>Zagotavlja, da so osebe, pooblaščene za obdelavo podatkov, zavezane k zaupnosti.</li>
              <li>Izvaja ustrezne tehnične in organizacijske ukrepe za varnost podatkov (izolacija podatkov posameznega kluba na ravni baze, nadzor dostopa, šifrirana povezava).</li>
              <li>Upravljavcu pomaga pri odzivanju na zahteve posameznikov (dostop, popravek, izbris) in pri izpolnjevanju njegovih obveznosti po GDPR.</li>
              <li>Po prenehanju Storitve na zahtevo izbriše ali vrne vse osebne podatke, razen če pravo EU ali Slovenije zahteva njihovo hrambo.</li>
              <li>Upravljavcu omogoči informacije, potrebne za dokazovanje skladnosti s to DPA.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">4. Podobdelovalci</h2>
            <p>
              Obdelovalec za izvajanje Storitve najema naslednje podobdelovalce, ki
              podatke hranijo znotraj EU: Supabase (baza podatkov in avtentikacija) ter
              ponudnik SMTP e-pošte. Upravljavec s to DPA daje splošno dovoljenje za
              najem navedenih podobdelovalcev. O morebitni zamenjavi ali dodatku
              podobdelovalca bo Obdelovalec Upravljavca obvestil vnaprej po e-pošti, da
              lahko po potrebi ugovarja.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">5. Prenos podatkov v tretje države</h2>
            <p>
              Obdelovalec podatkov ne prenaša izven Evropske unije/Evropskega
              gospodarskega prostora.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">6. Obveščanje o kršitvah varstva podatkov</h2>
            <p>
              Obdelovalec bo Upravljavca brez nepotrebnega odlašanja obvestil o vsaki
              kršitvi varstva osebnih podatkov, za katero izve, in mu posredoval razumno
              razpoložljive informacije, potrebne za izpolnitev obveznosti Upravljavca
              po členih 33 in 34 GDPR.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">7. Revizije</h2>
            <p>
              Obdelovalec Upravljavcu na razumno zahtevo omogoči informacije, potrebne za
              dokazovanje skladnosti z obveznostmi iz te DPA.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">8. Kontakt</h2>
            <p>
              Za vprašanja glede te DPA nam pišite na{" "}
              <a href="mailto:info@klubis.si" className="text-[#16a34a] font-semibold hover:underline">
                info@klubis.si
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
