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

export default function LandingPage() {
  return (
    <div className="lp min-h-screen bg-[#f5f5f0] text-gray-900 font-sans">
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
