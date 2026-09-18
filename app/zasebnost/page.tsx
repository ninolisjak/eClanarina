import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Politika zasebnosti",
  description: "Kako Klubis zbira, uporablja in varuje osebne podatke članov športnih klubov in društev. Podatki so shranjeni v EU, skladno z GDPR.",
  alternates: { canonical: "https://klubis.si/zasebnost" },
};

export default function ZasebnostPage() {
  return (
    <div style={{ background: "#f5f5f0" }} className="min-h-screen">
      <Navbar />
      <main className="max-w-[760px] mx-auto px-6 py-16">
        <h1 className="font-serif text-[36px] text-gray-900 mb-2">Politika zasebnosti</h1>
        <p className="text-[13px] text-[#94a3b8] mb-10">Zadnja posodobitev: 23. 7. 2026</p>

        <div className="space-y-8 text-[15px] text-[#475569] leading-[1.75]">
          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">1. Uvod</h2>
            <p>
              Ta politika zasebnosti pojasnjuje, katere osebne podatke zbiramo prek
              aplikacije klubis.si ("Storitev"), za kakšne namene jih obdelujemo, kje se
              hranijo ter katere pravice imate v zvezi z njimi, skladno s Splošno uredbo
              o varstvu podatkov (GDPR).
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">2. Kdo je za kaj odgovoren</h2>
            <p>
              Klub, ki uporablja klubis.si, je <strong>upravljavec</strong> osebnih
              podatkov svojih članov — on odloča, kateri podatki se zbirajo in za kakšen
              namen (npr. obračun članarine). klubis.si je <strong>obdelovalec</strong>,
              ki podatke obdeluje po navodilih Kluba in v okviru{" "}
              <a href="/dpa" className="text-[#16a34a] font-semibold hover:underline">
                Pogodbe o obdelavi osebnih podatkov (DPA)
              </a>
              . Za podatke o samem Klubu (kontaktni podatki predstavnika, podatki o
              računu) smo mi upravljavec.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">3. Katere podatke zbiramo</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Podatki o Klubu in uporabniku računa: ime, priimek, e-pošta, telefon, naziv kluba, IBAN in naslov Kluba (za izdajo UPN plačilnih nalogov).</li>
              <li>Podatki o članih Kluba: ime, priimek, e-pošta, telefon, sekcija/selekcija, status članstva, zgodovina plačil.</li>
              <li>Tehnični podatki: prijavne seje, dnevniški zapisi napak, IP naslov ob pošiljanju obrazcev (za preprečevanje zlorab).</li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">4. Nameni in pravna podlaga obdelave</h2>
            <p>
              Podatke obdelujemo za: izvajanje pogodbe (zagotavljanje Storitve Klubu),
              izstavljanje in sledenje članarinam, pošiljanje opomnikov za plačilo,
              samopostrežni portal za člane ter komunikacijo v zvezi z računom
              (potrditvena e-pošta, obvestila o nastavitvi). Pravna podlaga je izvajanje
              pogodbe s Klubom oziroma naš zakoniti interes pri zagotavljanju in izboljšavi
              Storitve.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">5. Kje se podatki hranijo</h2>
            <p>
              Vsi podatki se hranijo izključno na strežnikih znotraj Evropske unije
              (regija Frankfurt/Dublin), pri naši infrastrukturni podlagi Supabase.
              Podatki se ne prenašajo v tretje države zunaj EU/EGP.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">6. Obdelovalci in tretje osebe</h2>
            <p>Za delovanje Storitve uporabljamo naslednje podobdelovalce:</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li><strong>Supabase</strong> (baza podatkov, avtentikacija, hramba datotek) — EU regija.</li>
              <li><strong>Ponudnik e-pošte (SMTP)</strong> — za pošiljanje opomnikov, vabil in obvestil.</li>
            </ul>
            <p className="mt-2">
              Podatkov ne prodajamo ali delimo v tržne namene tretjim osebam.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">7. Obdobje hrambe</h2>
            <p>
              Podatke hranimo, dokler Klub aktivno uporablja Storitev. Po prekinitvi
              uporabe oz. na zahtevo za izbris podatke izbrišemo v razumnem roku, razen
              če zakon zahteva daljšo hrambo (npr. računovodski dokumenti).
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">8. Vaše pravice</h2>
            <p>V skladu z GDPR imate pravico do:</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>dostopa do svojih osebnih podatkov,</li>
              <li>popravka netočnih podatkov,</li>
              <li>izbrisa podatkov ("pravica do pozabe"),</li>
              <li>prenosljivosti podatkov,</li>
              <li>ugovora obdelavi in omejitve obdelave,</li>
              <li>vložitve pritožbe pri Informacijskem pooblaščencu RS (ip-rs.si).</li>
            </ul>
            <p className="mt-2">
              Član Kluba lahko zahtevo za izbris svojih podatkov naslovi neposredno na
              svoj Klub (upravljavca) ali na nas na{" "}
              <a href="mailto:info@klubis.si" className="text-[#16a34a] font-semibold hover:underline">
                info@klubis.si
              </a>
              , zahtevo pa bomo posredovali pristojnemu Klubu.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">9. Piškotki</h2>
            <p>
              Storitev uporablja izključno nujno potrebne piškotke za prijavo in
              vzdrževanje seje. Ne uporabljamo oglaševalskih ali analitičnih piškotkov
              tretjih oseb.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">10. Varnost podatkov</h2>
            <p>
              Dostop do podatkov posameznega Kluba je tehnično ločen od podatkov drugih
              klubov (izolacija na ravni baze podatkov). Dostop do administrativnega
              vmesnika je zaščiten z avtentikacijo; občutljive nastavitve so vidne samo
              pooblaščenim vlogam znotraj Kluba.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">11. Spremembe politike</h2>
            <p>
              To politiko lahko občasno posodobimo. Datum zadnje posodobitve je naveden
              na vrhu strani. O bistvenih spremembah vas obvestimo po e-pošti.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">12. Kontakt</h2>
            <p>
              Za vsa vprašanja glede zasebnosti nam pišite na{" "}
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
