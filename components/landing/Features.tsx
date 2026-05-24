import { Users, QrCode, Mail, LayoutDashboard, FileDown } from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Evidenca članov",
    description:
      "Uvoz iz Excela, masovno urejanje, razvrstljiva tabela po imenu, selekciji ali statusu. Vse informacije na enem mestu.",
    tag: "Osnova",
  },
  {
    icon: QrCode,
    title: "UPN QR kode",
    description:
      "Vsak račun dobi svojo UPN QR kodo skladno s slovenskim bančnim standardom. En klik — prenos ali tisk.",
    tag: "Plačila",
  },
  {
    icon: Mail,
    title: "Avtomatski e-opomniki",
    description:
      "Dnevni opomniki za neplačane članarine grejo ven sami. Idempotentni — brez dvojnega pošiljanja.",
    tag: "Avtomatizacija",
  },
  {
    icon: LayoutDashboard,
    title: "Članski portal",
    description:
      "Člani si ogledajo plačila in prenesejo QR kode prek čarobne povezave — brez gesla, brez aplikacije.",
    tag: "Portal",
  },
  {
    icon: FileDown,
    title: "Izvoz Excel & PDF",
    description:
      "Poročila z enim klikom. Primerno za revizorje, vodstvo kluba in letne skupščine.",
    tag: "Poročila",
  },
];

export default function Features() {
  return (
    <section id="funkcije" className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-16">
          <p className="text-xs font-semibold tracking-widest uppercase text-brand-600 mb-4">
            Funkcije
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl text-gray-900 leading-tight max-w-lg">
            Vse, kar klub
            <br />
            <em className="italic text-gray-400">resnično potrebuje.</em>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            const isLarge = i === 0;
            return (
              <div
                key={f.title}
                className={`group relative rounded-2xl border border-gray-200 bg-[#f5f5f0] hover:bg-white hover:border-gray-300 hover:shadow-sm transition-all duration-300 p-6 ${
                  isLarge ? "lg:col-span-2" : ""
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center shrink-0 group-hover:bg-brand-100 transition-colors">
                    <Icon size={18} className="text-brand-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-gray-900 text-base">{f.title}</h3>
                      <span className="text-[10px] text-brand-600 font-medium px-1.5 py-0.5 rounded bg-brand-50 border border-brand-100">
                        {f.tag}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 leading-relaxed">{f.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
