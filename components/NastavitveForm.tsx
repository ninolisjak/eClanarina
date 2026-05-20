"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Building2, Wallet, Save, CheckCircle2 } from "lucide-react";

interface Klub {
  id: string;
  ime: string;
  email: string | null;
  telefon: string | null;
  naslov: string | null;
  posta: string | null;
  davcna_stevilka: string | null;
  iban: string | null;
  banka: string | null;
  bic: string | null;
}

export default function NastavitveForm({ klub }: { klub: Klub }) {
  const router = useRouter();
  const [form, setForm] = useState<Klub>(klub);
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState("");
  const [uspeh, setUspeh] = useState(false);

  const set = (k: keyof Klub) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");
    setUspeh(false);
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase
      .from("klubi")
      .update({
        ime: form.ime,
        email: form.email || null,
        telefon: form.telefon || null,
        naslov: form.naslov || null,
        posta: form.posta || null,
        davcna_stevilka: form.davcna_stevilka || null,
        iban: form.iban || null,
        banka: form.banka || null,
        bic: form.bic || null,
      })
      .eq("id", klub.id);

    setLoading(false);

    if (error) {
      setNapaka("Napaka pri shranjevanju: " + error.message);
      return;
    }

    setUspeh(true);
    router.refresh();
    setTimeout(() => setUspeh(false), 3000);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Club info */}
      <section className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
            <Building2 className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Podatki o klubu</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className="block text-base font-semibold mb-2">Ime kluba</label>
            <input required className="input" value={form.ime ?? ""} onChange={set("ime")} />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Davčna številka</label>
            <input className="input" value={form.davcna_stevilka ?? ""} onChange={set("davcna_stevilka")} placeholder="SI12345678" />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Email kluba</label>
            <input type="email" className="input" value={form.email ?? ""} onChange={set("email")} placeholder="info@klub.si" />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Telefon</label>
            <input className="input" value={form.telefon ?? ""} onChange={set("telefon")} placeholder="+386 1 234 5678" />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Naslov</label>
            <input className="input" value={form.naslov ?? ""} onChange={set("naslov")} placeholder="Ulica in hišna št." />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Pošta</label>
            <input className="input" value={form.posta ?? ""} onChange={set("posta")} placeholder="1000 Ljubljana" />
          </div>
        </div>
      </section>

      {/* Bank / TRR */}
      <section className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <Wallet className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Plačilne informacije</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className="block text-base font-semibold mb-2">TRR (IBAN)</label>
            <input className="input font-mono" value={form.iban ?? ""} onChange={set("iban")} placeholder="SI56 0201 0001 2345 678" />
            <div className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Ta TRR bo uporabljen za generiranje UPN QR kod.
            </div>
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Banka</label>
            <input className="input" value={form.banka ?? ""} onChange={set("banka")} placeholder="NLB d.d." />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">BIC / SWIFT</label>
            <input className="input font-mono" value={form.bic ?? ""} onChange={set("bic")} placeholder="LJBASI2X" />
          </div>
        </div>
      </section>

      {napaka && (
        <div className="card p-4 mb-6 border-rose-200 bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-300">
          {napaka}
        </div>
      )}

      {uspeh && (
        <div className="card p-4 mb-6 border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-300 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5" />
          Spremembe so shranjene.
        </div>
      )}

      <div className="flex justify-end gap-3 sticky bottom-4">
        <button type="submit" disabled={loading} className="btn-primary shadow-lg">
          <Save className="w-5 h-5" />
          {loading ? "Shranjujem…" : "Shrani spremembe"}
        </button>
      </div>
    </form>
  );
}
