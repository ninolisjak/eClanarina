/**
 * Single source of truth for landing-page FAQ.
 * Consumed by the visible <FAQ/> accordion and by the FAQPage JSON-LD in app/page.tsx,
 * so the structured data always matches what the user sees.
 */
export type FaqItem = { q: string; a: string };

export const faqs: FaqItem[] = [
  {
    q: "Kaj je Klubis in za koga je namenjen?",
    a: "Klubis je slovenski program za upravljanje športnih klubov in društev. Namenjen je predsednikom, tajnikom in blagajnikom, ki vodijo evidenco članov, obračunavajo članarine in pošiljajo položnice. Deluje za nogometne, košarkarske, rokometne, odbojkarske, plavalne, atletske in vse ostale klube ter društva.",
  },
  {
    q: "Kaj če nimam tehničnega znanja?",
    a: "Klubis je zasnovan za navadne uporabnike — tajnice, predsednike in blagajnike, ki niso IT strokovnjaki. Postavitev traja 2 minuti, vmesnik je v slovenščini, za vsak korak obstaja vodič. Ni potrebno nič nameščati.",
  },
  {
    q: "Kako poteka pobiranje članarin?",
    a: "Za vsakega člana ustvarite članarino, Klubis pa samodejno pripravi UPN QR položnico s pravilnim IBAN-om in sklicem. Položnico pošljete po e-pošti z enim klikom, član jo skenira v svoji bančni aplikaciji in plača. Vi v nadzorni plošči vidite, kdo je plačal in kdo ne.",
  },
  {
    q: "Ali deluje z mojo banko?",
    a: "Da. UPN QR kode so skladne s slovenskim bančnim standardom in jih podpirajo vse slovenske banke ter mobilne bančne aplikacije (NLB, SKB, Sparkasse, Delavska hranilnica itd.). Vsak član preprosto skenira kodo v svoji bančni aplikaciji.",
  },
  {
    q: "Ali je Klubis primeren za nogometni klub z več selekcijami?",
    a: "Da. Sistem podpira poljubno število selekcij (U9, U11, U13, člani, veterani …) z ločeno evidenco članov in različnimi tipi članarin za vsako. Trenerji vidijo samo svojo selekcijo, blagajnik pa ima pregled nad celotnim klubom.",
  },
  {
    q: "Ali je primerno tudi za društva, ki niso športna?",
    a: "Da. Evidenca članov, članarine in UPN QR položnice delujejo enako za planinska, gasilska, kulturna, upokojenska in druga društva. Če pobirate članarino in vodite seznam članov, je Klubis pravo orodje.",
  },
  {
    q: "Koliko časa traja nastavitev?",
    a: "Osnovna nastavitev — registracija kluba, uvoz članov iz Excela in prva UPN QR koda — traja manj kot 2 minuti. Za celotno konfiguracijo z opomniki in portalom za člane potrebujete približno 15 minut.",
  },
  {
    q: "Koliko stane Klubis?",
    a: "Starter paket je brezplačen za vedno za klube do 30 članov in vključuje evidenco članov, UPN QR kode in Excel izvoz. Paket Klub stane 19 € na mesec (do 50 članov) in doda avtomatske e-opomnike ter članski portal. Večji klubi izberejo Klub+ (39 €) ali Pro (79 €).",
  },
  {
    q: "Ali je primerno za otroške selekcije?",
    a: "Ja. Sistem podpira več selekcij z ločeno evidenco članov za vsako. Trenerji lahko dostopajo samo do svoje selekcije. Podatki o mladoletnih članih so zavarovani skladno z GDPR in varstvom osebnih podatkov.",
  },
  {
    q: "Kaj se zgodi z mojimi podatki, če preneham?",
    a: "Vaši podatki so vaši. Ob odpovedi naročnine jih lahko kadarkoli izvozite v Excel ali PDF. Na zahtevo jih popolnoma izbrišemo v skladu z GDPR. Podatki so shranjeni v EU (Frankfurt/Dublin).",
  },
];
