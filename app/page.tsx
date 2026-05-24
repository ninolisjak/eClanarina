import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import SavingsCalculator from "@/components/landing/SavingsCalculator";
import Pricing from "@/components/landing/Pricing";
import Footer from "@/components/landing/Footer";
import PilotBanner from "@/components/landing/PilotBanner";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f5f5f0] text-gray-900 font-sans">
      <PilotBanner />
      <Navbar />
      <main>
        <Hero />

        <Features />
        <SavingsCalculator />

        <Pricing />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}


function FinalCTA() {
  return (
    <section className="py-28 relative overflow-hidden bg-[#1a2e1f]">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_30%_50%,rgba(34,197,94,0.12),transparent)] pointer-events-none"
      />
      <div className="relative max-w-3xl mx-auto px-6 text-center">
        <p className="text-xs font-semibold tracking-widest uppercase text-brand-400 mb-4">
          Pilot program
        </p>
        <h2 className="font-serif text-4xl sm:text-5xl text-white mb-5 leading-tight">
          Registrirajte klub danes,
          <br />
          <em>brezplačno za cel mesec.</em>
        </h2>
        <p className="text-white/50 text-lg mb-10 max-w-xl mx-auto">
          Neomejen dostop do vseh funkcij. Brez kreditne kartice.
          Brez tveganja.
        </p>
        <a
          href="/registracija"
          className="inline-block px-9 py-4 bg-brand-500 hover:bg-brand-400 text-white font-semibold rounded-2xl text-base transition-all duration-200 shadow-xl shadow-brand-500/20"
        >
          Začni pilot program →
        </a>
      </div>
    </section>
  );
}
