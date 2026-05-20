import PageHeader from "@/components/PageHeader";
import { User, Mail, Phone, Shield, Key, LogOut, Save } from "lucide-react";

export default function ProfilPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Moj profil"
        description="Vaši osebni podatki in dostop do kluba."
      />

      {/* Identity card */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center gap-5">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center text-3xl font-bold shrink-0">
            NL
          </div>
          <div className="flex-1">
            <div className="text-2xl font-bold text-slate-900 dark:text-white">Nino Lisjak</div>
            <div className="text-base text-slate-600 dark:text-slate-400 mt-1">
              Predsednik · NK Olimpija mladi
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="badge badge-info">
                <Shield className="w-3.5 h-3.5" /> Administrator
              </span>
              <span className="badge badge-success">Aktiven račun</span>
            </div>
          </div>
          <button className="btn-secondary">Zamenjaj sliko</button>
        </div>
      </div>

      {/* Personal info */}
      <section className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
            <User className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Osebni podatki</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-base font-semibold mb-2">Ime</label>
            <input className="input" defaultValue="Nino" />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Priimek</label>
            <input className="input" defaultValue="Lisjak" />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">
              <Mail className="w-4 h-4 inline mr-1.5 -mt-0.5" />
              Email
            </label>
            <input className="input" defaultValue="ninolisjak9@gmail.com" />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">
              <Phone className="w-4 h-4 inline mr-1.5 -mt-0.5" />
              Telefon
            </label>
            <input className="input" defaultValue="+386 41 000 000" />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Vloga v klubu</label>
            <select className="input" defaultValue="Predsednik">
              <option>Predsednik</option>
              <option>Blagajnik</option>
              <option>Tajnik</option>
              <option>Trener</option>
              <option>Član</option>
            </select>
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Jezik vmesnika</label>
            <select className="input">
              <option>Slovenščina</option>
              <option>Hrvatski</option>
              <option>English</option>
            </select>
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <Key className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Varnost</h2>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-base font-semibold">Geslo</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">
                Nazadnje spremenjeno 12. 1. 2026
              </div>
            </div>
            <button className="btn-secondary">Spremeni</button>
          </div>
          <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-base font-semibold">Dvostopenjska prijava (2FA)</div>
              <div className="text-sm text-slate-500 dark:text-slate-400">Trenutno izklopljena</div>
            </div>
            <button className="btn-secondary">Vklopi</button>
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
        <button className="btn-ghost text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10">
          <LogOut className="w-5 h-5" />
          Odjava
        </button>
        <div className="flex gap-3 justify-end">
          <button className="btn-secondary">Prekliči</button>
          <button className="btn-primary">
            <Save className="w-5 h-5" />
            Shrani
          </button>
        </div>
      </div>
    </div>
  );
}
