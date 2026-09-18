import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pogoji uporabe",
  description: "Pogoji uporabe storitve Klubis — programa za upravljanje športnih klubov in članarin.",
  alternates: { canonical: "https://klubis.si/pogoji" },
};

export default function PogojiPage() {
  return (
    <div style={{ background: "#f5f5f0" }} className="min-h-screen">
      <Navbar />
      <main className="max-w-[760px] mx-auto px-6 py-16">
        <h1 className="font-serif text-[36px] text-gray-900 mb-2">Pogoji uporabe</h1>
        <p className="text-[13px] text-[#94a3b8] mb-10">Zadnja posodobitev: 23. 7. 2026</p>

        <div className="space-y-8 text-[15px] text-[#475569] leading-[1.75]">
          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">1. Splošno</h2>
            <p>
              Ti pogoji uporabe ("Pogoji") urejajo uporabo spletne aplikacije klubis.si
              ("Storitev"), ki jo za upravljanje članstva, članarin in plačil uporabljajo
              športni in drugi klubi ("Klub", "vi"). Z registracijo računa ali uporabo
              Storitve sprejemate te Pogoje ter{" "}
              <a href="/zasebnost" className="text-[#16a34a] font-semibold hover:underline">
                Politiko zasebnosti
              </a>{" "}
              in{" "}
              <a href="/dpa" className="text-[#16a34a] font-semibold hover:underline">
                Pogodbo o obdelavi osebnih podatkov (DPA)
              </a>
              , ki je sestavni del teh Pogojev.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">2. Opis storitve</h2>
            <p>
              klubis.si je programska oprema kot storitev (SaaS), namenjena upravljanju
              članov, članarin, izdajanju plačilnih nalogov (UPN QR) in samopostrežnemu
              portalu za člane. Storitev ne opravlja plačilnih transakcij — plačila
              potekajo neposredno med članom in Klubom prek bančnega nakazila.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">3. Registracija računa</h2>
            <p>
              Za uporabo Storitve mora Klub ustvariti račun in navesti resnične podatke.
              Za varnost gesla in dostopa do računa je odgovoren Klub. Klub je dolžan nas
              nemudoma obvestiti o vsaki nepooblaščeni uporabi računa.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">4. Naročniški paketi in cena</h2>
            <p>
              Storitev je na voljo v več paketih (Starter, Klub, Klub+, Pro), ki se
              razlikujejo po številu članov in funkcionalnostih; veljavni cenik je
              objavljen na klubis.si/#cenik. V pilotnem obdobju je Storitev za nove Klube
              brezplačna prvi mesec. Po izteku pilotnega/brezplačnega obdobja vas bomo o
              morebitni uvedbi plačljive naročnine obvestili vnaprej po e-pošti.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">
              5. Odgovornost Kluba kot upravljavca podatkov
            </h2>
            <p>
              Klub je v razmerju do svojih članov upravljavec osebnih podatkov v smislu
              GDPR, klubis.si pa nastopa kot obdelovalec. Klub je odgovoren za zakonitost
              zbiranja in obdelave podatkov svojih članov (npr. obveščanje članov o
              obdelavi, pridobitev privolitev, kjer je to potrebno) ter za točnost
              vnesenih podatkov (vključno z IBAN in zneski članarin).
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">6. Razpoložljivost storitve</h2>
            <p>
              Trudimo se zagotavljati zanesljivo in neprekinjeno delovanje Storitve,
              vendar ne jamčimo 100-odstotne razpoložljivosti. O načrtovanih vzdrževalnih
              delih vas bomo, kjer je mogoče, obvestili vnaprej.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">7. Omejitev odgovornosti</h2>
            <p>
              Storitev ponujamo "takšno, kakršna je". V največjem obsegu, ki ga dopušča
              zakon, ne odgovarjamo za posredno škodo, izgubo dobička ali podatkov, ki bi
              nastala zaradi uporabe ali nezmožnosti uporabe Storitve, razen v primerih
              naklepa ali hude malomarnosti.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">8. Prekinitev uporabe</h2>
            <p>
              Klub lahko kadarkoli prekine uporabo Storitve in zahteva izbris računa ter
              podatkov v skladu s{" "}
              <a href="/zasebnost" className="text-[#16a34a] font-semibold hover:underline">
                Politiko zasebnosti
              </a>
              . Pridržujemo si pravico do začasne ali trajne ukinitve dostopa v primeru
              hujše kršitve teh Pogojev.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">9. Spremembe pogojev</h2>
            <p>
              Te Pogoje lahko občasno posodobimo. O bistvenih spremembah vas bomo
              obvestili po e-pošti ali z obvestilom v aplikaciji. Nadaljnja uporaba
              Storitve po uveljavitvi sprememb pomeni njihovo sprejetje.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">10. Veljavno pravo</h2>
            <p>
              Za te Pogoje velja pravo Republike Slovenije. Za reševanje morebitnih
              sporov je pristojno stvarno pristojno sodišče v Sloveniji.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-[20px] text-gray-900 mb-2">11. Kontakt</h2>
            <p>
              Za vprašanja v zvezi s temi Pogoji nam pišite na{" "}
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
