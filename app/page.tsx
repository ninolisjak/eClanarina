import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import TrustBar from "@/components/landing/TrustBar";
import Features from "@/components/landing/Features";
import SavingsCalculator from "@/components/landing/SavingsCalculator";
import HowItWorks from "@/components/landing/HowItWorks";
import Pricing from "@/components/landing/Pricing";
import FAQ from "@/components/landing/FAQ";
import Footer from "@/components/landing/Footer";
import PilotBanner from "@/components/landing/PilotBanner";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://klubis.si/#org",
      name: "klubis.si",
      url: "https://klubis.si",
      logo: {
        "@type": "ImageObject",
        url: "https://klubis.si/klubis_logo_z_napisom.png",
        width: 370,
        height: 110,
      },
      description: "Programska oprema za upravljanje športnih klubov v slovenščini.",
      foundingDate: "2025",
      areaServed: { "@type": "Country", name: "Slovenia" },
      inLanguage: "sl-SI",
      contactPoint: { "@type": "ContactPoint", contactType: "customer support", availableLanguage: "Slovenian" },
    },
    {
      "@type": "WebSite",
      "@id": "https://klubis.si/#website",
      url: "https://klubis.si",
      name: "klubis.si",
      publisher: { "@id": "https://klubis.si/#org" },
      inLanguage: "sl-SI",
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: "https://klubis.si/?q={search_term_string}" },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://klubis.si/#app",
      name: "klubis.si",
      url: "https://klubis.si",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: {
        "@type": "Offer",
        price: "19",
        priceCurrency: "EUR",
        priceValidUntil: "2027-12-31",
        availability: "https://schema.org/InStock",
        description: "Mesečna naročnina za upravljanje kluba",
      },
      description: "Vodite evidenco članov, pošiljajte UPN QR položnice in avtomatizirajte opomnik za članarino.",
      featureList: [
        "Evidenca članov",
        "UPN QR položnice",
        "Avtomatski opomniki",
        "Portal za člane",
        "Excel izvoz",
        "GDPR skladnost",
      ],
      publisher: { "@id": "https://klubis.si/#org" },
      inLanguage: "sl-SI",
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Kaj če nimam tehničnega znanja?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Klubis.si je zasnovan za navadne uporabnike — tajnice, predsednike in zakladnike, ki niso IT strokovnjaki. Postavitev traja 2 minuti, vmesnik je v slovenščini.",
          },
        },
        {
          "@type": "Question",
          name: "Ali deluje z mojo banko?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Da. UPN QR kode podpirajo vse slovenske banke in mobilne bančne aplikacije (NLB, SKB, Sparkasse, Delavska hranilnica itd.).",
          },
        },
        {
          "@type": "Question",
          name: "Koliko stane klubis.si?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Starter plan je brezplačen za vedno za klube do 30 članov. Pro plan stane 19 €/mesec in vključuje neomejeno število članov, UPN QR položnice in avtomatske opomnnike.",
          },
        },
        {
          "@type": "Question",
          name: "Koliko časa traja nastavitev?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Osnovna nastavitev — registracija kluba, uvoz članov in prva UPN QR koda — traja manj kot 2 minuti.",
          },
        },
        {
          "@type": "Question",
          name: "Kaj se zgodi z mojimi podatki, če preneham?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Vaši podatki so vaši. Ob odpovedi jih lahko kadarkoli izvozite v Excel. Na zahtevo jih popolnoma izbrišemo skladno z GDPR. Podatki so shranjeni v EU.",
          },
        },
      ],
    },
  ],
};

export default function LandingPage() {
  return (
    <div className="lp min-h-screen bg-[#f5f5f0] text-gray-900 font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PilotBanner />
      <Navbar />
      <main>
        <Hero />
        <TrustBar />
        <Features />
        <SavingsCalculator />
        <HowItWorks />
        <Pricing />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}


function FinalCTA() {
  return (
    <section className="py-24 relative overflow-hidden" style={{ background: "#14532d" }}>
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 70% 60% at 30% 50%, rgba(34,197,94,0.12), transparent)" }}
      />
      <div className="relative max-w-[640px] mx-auto px-6 text-center">
        <p className="text-[11px] font-bold tracking-[0.1em] uppercase mb-4" style={{ color: "#16a34a", opacity: 0.8 }}>
          Pilot program
        </p>
        <h2 className="font-serif text-[clamp(28px,5vw,44px)] text-white mb-4 leading-[1.15]">
          Registrirajte klub danes,<br/>
          <em className="italic">brezplačno za cel mesec.</em>
        </h2>
        <p className="text-white/50 text-base mb-8">
          Neomejen dostop do vseh funkcij. Brez kreditne kartice. Brez tveganja.
        </p>
        <a
          href="/registracija"
          className="inline-block px-8 py-4 text-white font-semibold rounded-[14px] text-[15px] transition-all"
          style={{ background: "#16a34a", boxShadow: "0 4px 16px rgba(22,163,74,0.2)" }}
        >
          Začni pilot program →
        </a>
      </div>
    </section>
  );
}
