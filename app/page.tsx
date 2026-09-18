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
import ForWhom from "@/components/landing/ForWhom";
import { faqs } from "@/components/landing/faq-data";
import { KEYWORDS, KEYWORDS_SL, SEO_DESCRIPTION, SEO_TITLE, SITE_NAME, SITE_URL } from "@/lib/seo";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: SITE_NAME,
      alternateName: ["klubis.si", "Klubis.si", "eClanarina", "e-Članarina"],
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/klubis_logo_z_napisom.png`,
        width: 370,
        height: 110,
      },
      description: SEO_DESCRIPTION,
      foundingDate: "2025",
      areaServed: { "@type": "Country", name: "Slovenia" },
      knowsLanguage: ["sl", "en"],
      keywords: KEYWORDS_SL.join(", "),
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "info@klubis.si",
        availableLanguage: ["Slovenian", "English"],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: "klubis.si",
      description: SEO_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#org` },
      inLanguage: "sl-SI",
    },
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: SEO_TITLE,
      description: SEO_DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#app` },
      inLanguage: "sl-SI",
      keywords: KEYWORDS_SL.slice(0, 40).join(", "),
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#app`,
      name: SITE_NAME,
      alternateName: "klubis.si",
      url: SITE_URL,
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Sports club management software",
      operatingSystem: "Web, iOS, Android (PWA)",
      isAccessibleForFree: true,
      offers: [
        {
          "@type": "Offer",
          name: "Starter",
          price: "0",
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          description: "Brezplačno za vedno — do 30 članov, evidenca članov, UPN QR kode, Excel izvoz",
        },
        {
          "@type": "Offer",
          name: "Klub",
          price: "19",
          priceCurrency: "EUR",
          priceValidUntil: "2027-12-31",
          availability: "https://schema.org/InStock",
          description: "19 € / mesec — do 50 članov, avtomatski e-opomniki, članski portal, PDF izvoz",
        },
        {
          "@type": "Offer",
          name: "Klub+",
          price: "39",
          priceCurrency: "EUR",
          priceValidUntil: "2027-12-31",
          availability: "https://schema.org/InStock",
          description: "39 € / mesec — do 150 članov, več selekcij, napredna poročila",
        },
        {
          "@type": "Offer",
          name: "Pro",
          price: "79",
          priceCurrency: "EUR",
          priceValidUntil: "2027-12-31",
          availability: "https://schema.org/InStock",
          description: "79 € / mesec — 150+ članov, neomejene selekcije, prednostna podpora",
        },
      ],
      description: SEO_DESCRIPTION,
      featureList: [
        "Evidenca članov in selekcij",
        "Uvoz članov iz Excela",
        "Obračun in pobiranje članarin",
        "UPN QR položnice za vse slovenske banke",
        "Avtomatski e-poštni opomniki za neplačane članarine",
        "Portal za člane",
        "Excel in PDF izvoz",
        "GDPR skladnost, podatki v EU",
      ],
      audience: {
        "@type": "Audience",
        audienceType: "Športni klubi in društva (nogometni, košarkarski, rokometni, odbojkarski, plavalni, atletski, teniški klubi, planinska in druga društva)",
        geographicArea: { "@type": "Country", name: "Slovenia" },
      },
      keywords: KEYWORDS.join(", "),
      publisher: { "@id": `${SITE_URL}/#org` },
      inLanguage: ["sl-SI", "en"],
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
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
        <ForWhom />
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
