import PageHeader from "@/components/PageHeader";
import { Building2, Wallet, Bell, Save, CreditCard } from "lucide-react";

export default function NastavitvePage() {
  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Nastavitve"
        description="Podatki o klubu, plačilne informacije in obvestila."
      />

      {/* Club info */}
      <section className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
            <Building2 className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Podatki o klubu</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-base font-semibold mb-2">Ime kluba</label>
            <input className="input" defaultValue="NK Olimpija mladi" />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Davčna številka</label>
            <input className="input" defaultValue="SI12345678" />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Naslov</label>
            <input className="input" defaultValue="Vodnikova cesta 155" />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Pošta</label>
            <input className="input" defaultValue="1000 Ljubljana" />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Email kluba</label>
            <input className="input" defaultValue="info@nkolimpija-mladi.si" />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Telefon</label>
            <input className="input" defaultValue="+386 1 234 5678" />
          </div>
        </div>
      </section>

      {/* Bank / TRR */}
      <section className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <Wallet className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Plačilne informacije
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className="block text-base font-semibold mb-2">TRR (IBAN)</label>
            <input
              className="input font-mono"
              defaultValue="SI56 0201 0001 2345 678"
            />
            <div className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Ta TRR bo uporabljen za generiranje UPN QR kod.
            </div>
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Banka</label>
            <input className="input" defaultValue="NLB d.d." />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">BIC / SWIFT</label>
            <input className="input font-mono" defaultValue="LJBASI2X" />
          </div>
        </div>
      </section>

      {/* Subscription */}
      <section className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <CreditCard className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Vaša naročnina</h2>
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
          <div>
            <div className="text-lg font-bold">Paket Klub · 19 € / mesec</div>
            <div className="text-base text-slate-600 dark:text-slate-400 mt-1">
              Do 200 članov · naslednja obnova 1. 6. 2026
            </div>
          </div>
          <div className="flex gap-3">
            <button className="btn-secondary">Spremeni paket</button>
            <button className="btn-ghost">Prekliči</button>
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
            <Bell className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Obvestila</h2>
        </div>

        <ul className="space-y-4">
          {[
            { label: "Pošlji opomnik članu, ko zapade članarina", on: true },
            { label: "Email obvestilo, ko prejmem plačilo", on: true },
            { label: "Tedenski povzetek po emailu (ob ponedeljkih)", on: false },
            { label: "SMS opozorilo za zapadla plačila nad 100 €", on: false },
          ].map((opt, i) => (
            <li
              key={i}
              className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-800"
            >
              <span className="text-base">{opt.label}</span>
              <span
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition ${
                  opt.on ? "bg-brand-600" : "bg-slate-300 dark:bg-slate-700"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    opt.on ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex justify-end gap-3">
        <button className="btn-secondary">Prekliči</button>
        <button className="btn-primary">
          <Save className="w-5 h-5" />
          Shrani spremembe
        </button>
      </div>
    </div>
  );
}
