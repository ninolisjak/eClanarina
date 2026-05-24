const testimonials = [
  {
    quote:
      "Prej smo vsak mesec ročno pošiljali položnice po e-pošti. Zdaj se vse zgodi samodejno — opomniki grejo ven sami, člani pa plačajo prek QR kode. Prihranimo vsaj 3 ure na mesec.",
    name: "Matej Horvat",
    role: "Predsednik · NK Drava Maribor",
    initials: "MH",
  },
  {
    quote:
      "Evidenca članov je bila prej v Excelu, ki ga je urejalo pet različnih ljudi. Zdaj je vse na enem mestu, člani pa sami vidijo, ali so plačali.",
    name: "Alenka Novak",
    role: "Blagajničarka · KK Šiška",
    initials: "AN",
  },
  {
    quote:
      "UPN kode so bile za nas ključne. Naši člani ne znajo bančništva prek spleta — z QR kodo pa plačajo pri blagajni v sekundi.",
    name: "Tomaž Pečnik",
    role: "Tajnik · VK Bled",
    initials: "TP",
  },
];

export default function Testimonials() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-16">
          <p className="text-xs font-semibold tracking-widest uppercase text-brand-600 mb-4">
            Mnenja
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl text-gray-900 leading-tight">
            Kar pravijo
            <br />
            <em className="italic text-gray-400">naši klubi.</em>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="rounded-2xl border border-gray-200 bg-[#f5f5f0] p-7 flex flex-col"
            >
              <span className="text-5xl text-brand-200 font-serif leading-none mb-4 select-none">"</span>
              <p className="text-gray-600 text-sm leading-relaxed flex-1 mb-8">
                {t.quote}
              </p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 font-semibold text-xs shrink-0">
                  {t.initials}
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-900">{t.name}</p>
                  <p className="text-xs text-gray-400">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
