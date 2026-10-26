"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { posodobiKlub } from "@/app/actions/nastavitve";
import { preveriIban, normalizirajIban, formatirajIban } from "@/lib/iban";
import { Building2, Wallet, Palette, Save, CheckCircle2, RotateCcw, AlertTriangle } from "lucide-react";

interface Klub {
  id: string;
  ime: string;
  email: string | null;
  telefon: string | null;
  naslov: string | null;
  posta: string | null;
  davcna_stevilka: string | null;
  ddv_zavezanec?: boolean | null;
  iban: string | null;
  banka: string | null;
  bic: string | null;
  barva_primary: string | null;
  barva_secondary: string | null;
}

interface Preset {
  label: string;
  primary: string;
  secondary: string;
}

const PRESETS: Preset[] = [
  { label: "Zelena & zlata",     primary: "#16a34a", secondary: "#f59e0b" },
  { label: "Modra & rumena",     primary: "#2563eb", secondary: "#facc15" },
  { label: "Rdeča & temno modra", primary: "#dc2626", secondary: "#1e3a8a" },
  { label: "Oranžna & temna",    primary: "#ea580c", secondary: "#1e293b" },
  { label: "Vijolična & zlata",  primary: "#7c3aed", secondary: "#eab308" },
  { label: "Tirkizna & koral",   primary: "#0d9488", secondary: "#f43f5e" },
];

const isHex = (v: string) => /^#[0-9a-fA-F]{6}$/.test(v);

export default function NastavitveForm({ klub }: { klub: Klub }) {
  const router = useRouter();
  const [form, setForm] = useState<Klub>(klub);
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState("");
  const [uspeh, setUspeh] = useState(false);

  const set = (k: keyof Klub) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const ibanVnesen = !!form.iban && form.iban.trim() !== "";
  const ibanNapaka = ibanVnesen ? preveriIban(form.iban) : null;

  const setBarva = (k: "barva_primary" | "barva_secondary", v: string | null) =>
    setForm((f) => ({ ...f, [k]: v }));

  const applyPreset = (p: Preset) => {
    setForm((f) => ({ ...f, barva_primary: p.primary, barva_secondary: p.secondary }));
  };

  const resetBarve = () => {
    setForm((f) => ({ ...f, barva_primary: null, barva_secondary: null }));
  };

  const primaryHex   = form.barva_primary   ?? "#64748b";
  const secondaryHex = form.barva_secondary ?? "#64748b";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");
    setUspeh(false);

    const cleanPrimary   = form.barva_primary   && isHex(form.barva_primary)   ? form.barva_primary   : null;
    const cleanSecondary = form.barva_secondary && isHex(form.barva_secondary) ? form.barva_secondary : null;

    if (ibanVnesen && ibanNapaka) {
      setNapaka("IBAN ni veljaven: " + ibanNapaka);
      return;
    }

    setLoading(true);
    const { napaka: error } = await posodobiKlub({
      ime: form.ime,
      email: form.email || null,
      telefon: form.telefon || null,
      naslov: form.naslov || null,
      posta: form.posta || null,
      davcna_stevilka: form.davcna_stevilka || null,
      // Pošljemo le ob spremembi, da shranjevanje deluje tudi pred migracijo stolpca.
      ...(!!form.ddv_zavezanec !== !!klub.ddv_zavezanec ? { ddv_zavezanec: !!form.ddv_zavezanec } : {}),
      iban: ibanVnesen ? normalizirajIban(form.iban) : null,
      banka: form.banka || null,
      bic: form.bic ? form.bic.toUpperCase().replace(/\s+/g, "") : null,
      barva_primary:   cleanPrimary,
      barva_secondary: cleanSecondary,
    });

    setLoading(false);

    if (error) {
      setNapaka("Napaka pri shranjevanju: " + error);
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
            <label className="flex items-start gap-2 mt-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5"
                checked={!!form.ddv_zavezanec}
                onChange={(e) => setForm((f) => ({ ...f, ddv_zavezanec: e.target.checked }))}
              />
              <span>
                Klub je zavezanec za DDV
                <span className="block text-slate-500 dark:text-slate-400">
                  Če ni označeno, položnica navede, da DDV ni obračunan po 94. členu ZDDV-1.
                </span>
              </span>
            </label>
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
            <input
              className={`input font-mono ${ibanVnesen && ibanNapaka ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20" : ""}`}
              value={form.iban ?? ""}
              onChange={set("iban")}
              onBlur={() => setForm((f) => ({ ...f, iban: f.iban && f.iban.trim() ? formatirajIban(f.iban) : f.iban }))}
              placeholder="SI56 0201 0001 2345 678"
              inputMode="text"
              autoCapitalize="characters"
              spellCheck={false}
            />
            {ibanVnesen && ibanNapaka ? (
              <div className="flex items-start gap-2 text-sm text-rose-600 dark:text-rose-400 mt-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{ibanNapaka}</span>
              </div>
            ) : ibanVnesen ? (
              <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400 mt-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>IBAN je veljaven — UPN QR kode bodo delovale.</span>
              </div>
            ) : (
              <div className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Ta TRR bo uporabljen za generiranje UPN QR kod. Prepišite ga s pogodbe o računu ali iz spletne banke.
              </div>
            )}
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

      {/* Club colors */}
      <section className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
            <Palette className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Barve kluba</h2>
        </div>
        <p className="text-base text-slate-500 dark:text-slate-400 mb-5">
          Izberite primarno in sekundarno barvo vašega kluba. Uporabljeni bosta v gumbih, oznakah in poudarkih.
          Ostane nastavljeno tudi za trenerje, blagajnike in člane.
        </p>

        {/* Preset chips */}
        <div className="mb-5">
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">Hitra izbira</div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => {
              const active = form.barva_primary === p.primary && form.barva_secondary === p.secondary;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition text-sm font-medium
                    ${active
                      ? "border-brand-500 bg-brand-50 dark:bg-brand-500/15"
                      : "border-navy-200 hover:border-brand-400 dark:border-dc-900 dark:hover:border-brand-500"}`}
                >
                  <span className="flex">
                    <span className="w-4 h-4 rounded-full border border-white/40" style={{ background: p.primary }} />
                    <span className="w-4 h-4 rounded-full border border-white/40 -ml-1" style={{ background: p.secondary }} />
                  </span>
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom pickers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          <div>
            <label className="block text-base font-semibold mb-2">Primarna barva</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={primaryHex}
                onChange={(e) => setBarva("barva_primary", e.target.value)}
                className="w-14 h-14 rounded-xl border border-navy-200 dark:border-dc-900 bg-transparent cursor-pointer p-1"
                aria-label="Izberi primarno barvo"
              />
              <input
                type="text"
                value={form.barva_primary ?? ""}
                onChange={(e) => setBarva("barva_primary", e.target.value || null)}
                className="input font-mono flex-1"
                placeholder="#16a34a"
                maxLength={7}
              />
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Glavna barva — gumbi, povezave, aktivni meni.
            </div>
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Sekundarna barva</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={secondaryHex}
                onChange={(e) => setBarva("barva_secondary", e.target.value)}
                className="w-14 h-14 rounded-xl border border-navy-200 dark:border-dc-900 bg-transparent cursor-pointer p-1"
                aria-label="Izberi sekundarno barvo"
              />
              <input
                type="text"
                value={form.barva_secondary ?? ""}
                onChange={(e) => setBarva("barva_secondary", e.target.value || null)}
                className="input font-mono flex-1"
                placeholder="#f59e0b"
                maxLength={7}
              />
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Poudarki — gradienti, ikone hitrih dejanj.
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="rounded-xl border border-navy-100 dark:border-dc-900 p-4 bg-navy-50/40 dark:bg-dc-600/40">
          <div className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-3">Predogled</div>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="inline-flex items-center justify-center px-5 py-3 rounded-xl text-white text-base font-semibold shadow"
              style={{ background: primaryHex }}
            >
              Glavni gumb
            </span>
            <span
              className="inline-flex items-center justify-center px-5 py-3 rounded-xl text-white text-base font-semibold shadow"
              style={{ background: `linear-gradient(135deg, ${primaryHex}, ${secondaryHex})` }}
            >
              Gradient
            </span>
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-medium border"
              style={{ color: primaryHex, borderColor: primaryHex, background: `${primaryHex}15` }}
            >
              Oznaka
            </span>
            <span
              className="w-9 h-9 rounded-full grid place-items-center text-white text-sm font-semibold shadow"
              style={{ background: `linear-gradient(135deg, ${primaryHex}, ${secondaryHex})` }}
            >
              NK
            </span>
          </div>
        </div>

        {(form.barva_primary || form.barva_secondary) && (
          <button
            type="button"
            onClick={resetBarve}
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <RotateCcw className="w-4 h-4" />
            Ponastavi na privzeto (nevtralno)
          </button>
        )}
      </section>

      {napaka && (
        <div className="card p-4 mb-6 border-rose-200 bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-300">
          {napaka}
        </div>
      )}

      <div className="flex justify-end gap-3 sticky bottom-4">
        <button type="submit" disabled={loading} className="btn-primary shadow-lg">
          <Save className="w-5 h-5" />
          {loading ? "Shranjujem…" : "Shrani spremembe"}
        </button>
      </div>

      {uspeh && (
        <div className="fixed bottom-6 right-6 z-50 card p-4 border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-300 flex items-center gap-3 shadow-lg">
          <CheckCircle2 className="w-5 h-5" />
          Spremembe so shranjene.
        </div>
      )}
    </form>
  );
}
