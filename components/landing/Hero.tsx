import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative min-h-[88vh] flex items-center overflow-hidden bg-[#f5f5f0]">
      {/* Decorative blobs — cream/green */}
      <div aria-hidden className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-80px] right-[10%] w-[420px] h-[420px] rounded-full bg-brand-100/60 blur-3xl" />
        <div className="absolute bottom-[-60px] right-[30%] w-[300px] h-[300px] rounded-full bg-orange-100/40 blur-3xl" />
        <div className="absolute top-[20%] left-[-80px] w-[280px] h-[280px] rounded-full bg-brand-50 blur-2xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 py-24 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          {/* Left col */}
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-brand-600 mb-6">
              Središče za športne klube
            </p>

            <h1 className="font-serif text-5xl sm:text-6xl text-gray-900 leading-[1.08] mb-7">
              Upravljanje kluba
              <br />
              <em className="italic">*brez*</em> tajnice.
            </h1>

            <p className="text-gray-500 text-lg leading-relaxed max-w-md mb-10">
              Zamenjajte ročno administracijo za avtomatizacijo. Vodite
              evidenco članov, prejemajte plačila z UPN QR kodami in
              pošiljajte opomnike—vse v enem sistemu za le{" "}
              <strong className="text-gray-700">19 €/mesec</strong>.
            </p>

            <div className="flex flex-wrap gap-4 mb-10">
              <Link
                href="/registracija"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-2xl text-base transition-all shadow-lg shadow-brand-500/25"
              >
                Začni brezplačno preizkušnjo
              </Link>
              <Link
                href="#funkcije"
                className="inline-flex items-center gap-1.5 px-6 py-3.5 text-gray-600 hover:text-gray-900 font-medium text-base transition-colors"
              >
                Poglej kako deluje <ArrowRight size={15} />
              </Link>
            </div>

            {/* Stat pills */}
            <div className="flex flex-wrap gap-3">
              {[
                { num: "2 min", label: "Postavitev" },
                { num: "0 €", label: "Skriti stroški" },
                { num: "1 mes", label: "Brezplačni preizkus" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-white border border-gray-200 shadow-sm"
                >
                  <span className="font-bold text-gray-900 text-sm">{s.num}</span>
                  <span className="w-px h-3 bg-gray-200" />
                  <span className="text-sm text-gray-400">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right col — Dashboard card */}
          <div className="relative">
            <MockDashboard />
          </div>
        </div>
      </div>
    </section>
  );
}

function MockDashboard() {
  return (
    <div className="rounded-2xl bg-[#1a2419] shadow-2xl overflow-hidden border border-white/5">
      {/* Window chrome */}
      <div className="flex items-center gap-2 px-4 py-3 bg-[#141d13] border-b border-white/5">
        <span className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
        <span className="ml-3 text-[11px] text-white/20 font-medium">KPI</span>
      </div>

      <div className="p-5">
        {/* KPI row */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <KpiCard label="Aktivni Člani" value="342" sub="+1.2%" subColor="text-brand-400" />
          <KpiCard label="Prihodki" value="€ 4,120" sub="Zadnjih 30 dni." subColor="text-white/30" />
          <KpiCard label="Neplačane članarine" value="€ 980" sub="Opozorilo" subColor="text-red-400" valueColor="text-red-300" />
        </div>

        {/* Member table */}
        <div className="rounded-xl overflow-hidden border border-white/5">
          <div className="grid grid-cols-4 px-4 py-2.5 border-b border-white/5 bg-white/[0.03]">
            {["Član", "Status", "Plačilo", "Akcije"].map((h) => (
              <span key={h} className="text-[10px] text-white/25 uppercase tracking-wider font-medium">{h}</span>
            ))}
          </div>

          {[
            { name: "Janez Novak", status: "Aktivno", paid: true, paidLabel: "Plačano (UPN)" },
            { name: "Marija Kovač", status: "Čakanje", paid: false, paidLabel: "Neplačano" },
          ].map((m, i) => (
            <div
              key={m.name}
              className={`grid grid-cols-4 items-center px-4 py-3 ${i === 0 ? "border-b border-white/5" : ""}`}
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-[9px] text-white/40 font-bold shrink-0">
                  {m.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <span className="text-xs text-white/60 truncate">{m.name}</span>
              </div>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full w-fit ${
                  m.paid
                    ? "bg-brand-500/15 text-brand-400"
                    : "bg-amber-500/15 text-amber-400"
                }`}
              >
                {m.status}
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full w-fit ${
                  m.paid
                    ? "bg-brand-500/15 text-brand-400"
                    : "bg-red-500/15 text-red-400"
                }`}
              >
                {m.paidLabel}
              </span>
              <span className="text-white/20 text-xs">✎</span>
            </div>
          ))}
        </div>

        {/* Tooltip bar */}
        <div className="mt-3 px-3 py-2 rounded-lg bg-white/[0.05] border border-white/5 text-[10px] text-white/30">
          Naslednji samodejni opomnik: <span className="text-white/50">01.11.2023</span>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  subColor,
  valueColor = "text-white",
}: {
  label: string;
  value: string;
  sub: string;
  subColor: string;
  valueColor?: string;
}) {
  return (
    <div className="rounded-xl bg-white/[0.05] border border-white/5 p-3">
      <p className="text-[9px] text-white/30 mb-2 leading-tight">{label}</p>
      <p className={`text-lg font-bold ${valueColor} mb-0.5`}>{value}</p>
      <p className={`text-[9px] ${subColor}`}>{sub}</p>
    </div>
  );
}
