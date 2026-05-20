import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/PageHeader";
import LogoutButton from "@/components/LogoutButton";
import { User, Mail, Phone, Shield, Key, Save } from "lucide-react";

export default async function ProfilPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  type ProfilRaw = {
    id: string; ime: string | null; priimek: string | null; telefon: string | null; vloga: string;
    klubi: { ime: string; email: string | null; iban: string | null } | null;
  };

  const { data: profilData } = await supabase
    .from("profili")
    .select("id, ime, priimek, telefon, vloga, klubi(ime, email, iban)")
    .eq("id", user!.id)
    .maybeSingle();

  const profil = profilData as ProfilRaw | null;
  const imeKluba = profil?.klubi?.ime ?? "";
  const inicialke = ((profil?.ime?.[0] ?? "") + (profil?.priimek?.[0] ?? "")).toUpperCase() || "?";

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader title="Moj profil" description="Vaši osebni podatki in dostop do kluba." />

      <div className="card p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center gap-5">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center text-3xl font-bold shrink-0">
            {inicialke}
          </div>
          <div className="flex-1">
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {profil?.ime} {profil?.priimek}
            </div>
            <div className="text-base text-slate-600 dark:text-slate-400 mt-1">
              {profil?.vloga} · {imeKluba}
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="badge badge-info"><Shield className="w-3.5 h-3.5" /> Administrator</span>
              <span className="badge badge-success">Aktiven račun</span>
            </div>
          </div>
        </div>
      </div>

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
            <input className="input" defaultValue={profil?.ime ?? ""} />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Priimek</label>
            <input className="input" defaultValue={profil?.priimek ?? ""} />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">
              <Mail className="w-4 h-4 inline mr-1.5 -mt-0.5" />Email
            </label>
            <input className="input" defaultValue={user?.email ?? ""} disabled />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">
              <Phone className="w-4 h-4 inline mr-1.5 -mt-0.5" />Telefon
            </label>
            <input className="input" defaultValue={profil?.telefon ?? ""} />
          </div>
        </div>
      </section>

      <section className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <Key className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Varnost</h2>
        </div>
        <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-base font-semibold">Geslo</div>
            <div className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</div>
          </div>
          <button className="btn-secondary">Spremeni geslo</button>
        </div>
      </section>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3">
        <LogoutButton />
        <div className="flex gap-3 justify-end">
          <button className="btn-secondary">Prekliči</button>
          <button className="btn-primary">
            <Save className="w-5 h-5" />Shrani
          </button>
        </div>
      </div>
    </div>
  );
}
