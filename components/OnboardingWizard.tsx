"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import { preveriIban, normalizirajIban, formatirajIban } from "@/lib/iban";
import { User, Building2, Wallet, CheckCircle2, ArrowRight, ArrowLeft, Info } from "lucide-react";

interface Props {
  klubId: string;
  imeKluba: string;
  userId: string;
  imeUporabnika: string;
  priimekUporabnika: string;
}

interface ProfilForm {
  ime: string;
  priimek: string;
  telefon: string;
}

interface KontaktForm {
  naslov: string;
  posta: string;
  email: string;
  telefon: string;
  davcna_stevilka: string;
}

interface PlaciloForm {
  iban: string;
  banka: string;
  bic: string;
}

const emptyKontakt: KontaktForm = { naslov: "", posta: "", email: "", telefon: "", davcna_stevilka: "" };
const emptyPlacilo: PlaciloForm = { iban: "", banka: "", bic: "" };

export default function OnboardingWizard({ klubId, imeKluba, userId, imeUporabnika, priimekUporabnika }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [profil, setProfil] = useState<ProfilForm>({ ime: imeUporabnika, priimek: priimekUporabnika, telefon: "" });
  const [kontakt, setKontakt] = useState<KontaktForm>(emptyKontakt);
  const [placilo, setPlacilo] = useState<PlaciloForm>(emptyPlacilo);
  const [saving, setSaving] = useState(false);
  const [napaka, setNapaka] = useState("");

  const saveProfilAndAdvance = async () => {
    setNapaka("");
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.from("profili").update({
      ime: profil.ime.trim() || null,
      priimek: profil.priimek.trim() || null,
      telefon: profil.telefon.trim() || null,
    }).eq("id", userId);
    setSaving(false);
    if (error) { setNapaka("Napaka pri shranjevanju: " + error.message); return; }
    setStep(2);
  };

  const saveKlubAndAdvance = async <T extends KontaktForm | PlaciloForm>(payload: Partial<T>, nextStep: 3 | 4) => {
    setNapaka("");
    setSaving(true);
    const supabase = createClient();
    const cleaned: Record<string, string | null> = {};
    for (const [k, v] of Object.entries(payload)) {
      cleaned[k] = v && String(v).trim() !== "" ? String(v) : null;
    }
    const { error } = await supabase.from("klubi").update(cleaned).eq("id", klubId);
    setSaving(false);
    if (error) { setNapaka("Napaka pri shranjevanju: " + error.message); return; }
    setStep(nextStep);
  };

  const skipTo = (nextStep: 2 | 3 | 4) => { setNapaka(""); setStep(nextStep); };

  const ibanVnesen = placilo.iban.trim() !== "";
  const ibanNapaka = ibanVnesen ? preveriIban(placilo.iban) : null;

  const savePlaciloAndAdvance = () => {
    if (ibanVnesen && ibanNapaka) {
      setNapaka("IBAN ni veljaven: " + ibanNapaka);
      return;
    }
    saveKlubAndAdvance<PlaciloForm>(
      {
        iban: ibanVnesen ? normalizirajIban(placilo.iban) : "",
        banka: placilo.banka,
        bic: placilo.bic.toUpperCase().replace(/\s+/g, ""),
      },
      4
    );
  };

  const setPr = (k: keyof ProfilForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setProfil((f) => ({ ...f, [k]: e.target.value }));
  const setK = (k: keyof KontaktForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setKontakt((f) => ({ ...f, [k]: e.target.value }));
  const setP = (k: keyof PlaciloForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setPlacilo((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-xl">
        <div className="flex justify-center mb-6">
          <Image src="/logo.png" alt="Klubis" width={64} height={64} className="rounded-2xl" />
        </div>

        <div className="card p-8 md:p-10">
          {/* Progress */}
          <div className="flex items-center justify-center gap-2 mb-7">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-2 rounded-full transition-all ${
                  s === step ? "w-10 bg-brand-500" : s < step ? "w-6 bg-brand-300" : "w-6 bg-slate-200 dark:bg-slate-800"
                }`}
              />
            ))}
          </div>

          {/* Step 1: Personal profile */}
          {step === 1 && (
            <>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  <User className="w-5 h-5" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Vaš profil</h2>
              </div>
              <p className="text-base text-slate-500 dark:text-slate-400 mb-6">
                Preverite svoje podatke. Telefonska številka je neobvezna.
              </p>
              <form onSubmit={(e) => { e.preventDefault(); saveProfilAndAdvance(); }} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-base font-semibold mb-2">Ime</label>
                    <input required className="input" value={profil.ime} onChange={setPr("ime")} placeholder="Janez" />
                  </div>
                  <div>
                    <label className="block text-base font-semibold mb-2">Priimek</label>
                    <input required className="input" value={profil.priimek} onChange={setPr("priimek")} placeholder="Novak" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-base font-semibold mb-2">Telefon</label>
                    <input className="input" value={profil.telefon} onChange={setPr("telefon")} placeholder="+386 31 123 456" />
                  </div>
                </div>
                {napaka && (
                  <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
                    {napaka}
                  </div>
                )}
                <div className="flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button type="submit" disabled={saving} className="btn-primary">
                    {saving ? "Shranjujem…" : (<>Naprej <ArrowRight className="w-5 h-5" /></>)}
                  </button>
                </div>
              </form>
            </>
          )}

          {/* Step 2: Club contact */}
          {step === 2 && (
            <>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  <Building2 className="w-5 h-5" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Kontakt kluba</h2>
              </div>
              <p className="text-base text-slate-500 dark:text-slate-400 mb-6">
                Osnovni podatki kluba <strong>{imeKluba}</strong>. Vsa polja so neobvezna.
              </p>
              <form onSubmit={(e) => { e.preventDefault(); saveKlubAndAdvance(kontakt, 3); }} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-base font-semibold mb-2">Naslov</label>
                    <input className="input" value={kontakt.naslov} onChange={setK("naslov")} placeholder="Ulica in hišna št." />
                  </div>
                  <div>
                    <label className="block text-base font-semibold mb-2">Pošta</label>
                    <input className="input" value={kontakt.posta} onChange={setK("posta")} placeholder="1000 Ljubljana" />
                  </div>
                  <div>
                    <label className="block text-base font-semibold mb-2">Davčna številka</label>
                    <input className="input" value={kontakt.davcna_stevilka} onChange={setK("davcna_stevilka")} placeholder="SI12345678" />
                  </div>
                  <div>
                    <label className="block text-base font-semibold mb-2">Email kluba</label>
                    <input type="email" className="input" value={kontakt.email} onChange={setK("email")} placeholder="info@klub.si" />
                  </div>
                  <div>
                    <label className="block text-base font-semibold mb-2">Telefon kluba</label>
                    <input className="input" value={kontakt.telefon} onChange={setK("telefon")} placeholder="+386 1 234 5678" />
                  </div>
                </div>
                {napaka && (
                  <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
                    {napaka}
                  </div>
                )}
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-2 text-base font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                    <ArrowLeft className="w-4 h-4" /> Nazaj
                  </button>
                  <div className="flex items-center gap-4">
                    <button type="button" onClick={() => skipTo(3)} className="text-base font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                      Preskoči za zdaj
                    </button>
                    <button type="submit" disabled={saving} className="btn-primary">
                      {saving ? "Shranjujem…" : (<>Naprej <ArrowRight className="w-5 h-5" /></>)}
                    </button>
                  </div>
                </div>
              </form>
            </>
          )}

          {/* Step 3: Payment info */}
          {step === 3 && (
            <>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <Wallet className="w-5 h-5" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Plačilne informacije</h2>
              </div>
              <p className="text-base text-slate-500 dark:text-slate-400 mb-4">
                Potrebujemo za generiranje UPN QR kod. Lahko dodate kasneje v Nastavitvah.
              </p>
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-300 mb-5">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <span>IBAN je potreben za generiranje UPN QR kod za vaše člane.</span>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); savePlaciloAndAdvance(); }} className="space-y-5">
                <div className="space-y-4">
                  <div>
                    <label className="block text-base font-semibold mb-2">TRR (IBAN)</label>
                    <input
                      className={`input font-mono ${ibanVnesen && ibanNapaka ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20" : ""}`}
                      value={placilo.iban}
                      onChange={setP("iban")}
                      onBlur={() => setPlacilo((f) => ({ ...f, iban: f.iban.trim() ? formatirajIban(f.iban) : f.iban }))}
                      placeholder="SI56 0201 0001 2345 678"
                      autoCapitalize="characters"
                      spellCheck={false}
                    />
                    {ibanVnesen && ibanNapaka ? (
                      <div className="text-sm text-rose-600 dark:text-rose-400 mt-2">{ibanNapaka}</div>
                    ) : ibanVnesen ? (
                      <div className="text-sm text-emerald-600 dark:text-emerald-400 mt-2">IBAN je veljaven.</div>
                    ) : null}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-base font-semibold mb-2">Banka</label>
                      <input className="input" value={placilo.banka} onChange={setP("banka")} placeholder="NLB d.d." />
                    </div>
                    <div>
                      <label className="block text-base font-semibold mb-2">BIC / SWIFT</label>
                      <input className="input font-mono" value={placilo.bic} onChange={setP("bic")} placeholder="LJBASI2X" />
                    </div>
                  </div>
                </div>
                {napaka && (
                  <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
                    {napaka}
                  </div>
                )}
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button type="button" onClick={() => setStep(2)} className="inline-flex items-center gap-2 text-base font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                    <ArrowLeft className="w-4 h-4" /> Nazaj
                  </button>
                  <div className="flex items-center gap-4">
                    <button type="button" onClick={() => skipTo(4)} className="text-base font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                      Preskoči za zdaj
                    </button>
                    <button type="submit" disabled={saving} className="btn-primary">
                      {saving ? "Shranjujem…" : (<>Naprej <ArrowRight className="w-5 h-5" /></>)}
                    </button>
                  </div>
                </div>
              </form>
            </>
          )}

          {/* Step 4: Done */}
          {step === 4 && (
            <div className="text-center py-4">
              <div className="flex justify-center mb-5">
                <div className="p-4 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Klub je pripravljen!</h2>
              <p className="text-base text-slate-500 dark:text-slate-400 mb-7 max-w-md mx-auto">
                Začnite z dodajanjem članov in selekcij. Manjkajoče podatke lahko kadar koli dopolnite v Nastavitvah.
              </p>
              <button onClick={() => router.push("/dashboard")} className="btn-primary">
                Pojdi na nadzorno ploščo
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
