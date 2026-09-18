"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Mail, Lock, User, Building2, Eye, EyeOff, UserPlus } from "lucide-react";

export default function RegistracijaPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    ime: "",
    priimek: "",
    imeKluba: "",
    email: "",
    geslo: "",
    geslo2: "",
  });
  const [prikaziGeslo, setPrikaziGeslo] = useState(false);
  const [soglasje, setSoglasje] = useState(false);
  const [napaka, setNapaka] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");

    if (form.geslo !== form.geslo2) {
      setNapaka("Gesli se ne ujemata.");
      return;
    }
    if (form.geslo.length < 8) {
      setNapaka("Geslo mora imeti vsaj 8 znakov.");
      return;
    }
    if (!soglasje) {
      setNapaka("Za nadaljevanje se morate strinjati s pogoji uporabe in politiko zasebnosti.");
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.geslo,
      options: {
        data: {
          ime: form.ime,
          priimek: form.priimek,
          soglasje_sprejeto_at: new Date().toISOString(),
        },
      },
    });

    if (error) {
      setNapaka(error.message === "User already registered"
        ? "Ta email je že registriran. Poskusite se prijaviti."
        : "Napaka pri registraciji. Preverite podatke.");
      setLoading(false);
      return;
    }

    // Store club name in sessionStorage for the onboarding page
    sessionStorage.setItem("imeKluba", form.imeKluba);
    router.push("/onboarding");
  };

  return (
    <div className="card p-8">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Ustvarite račun</h1>
      <p className="text-base text-slate-500 dark:text-slate-400 mb-7">
        Registrirajte vaš klub — brezplačno za 30 dni
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-base font-semibold mb-2">Ime</label>
            <div className="relative">
              <User className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input type="text" required className="input pl-12" placeholder="Janez"
                value={form.ime} onChange={set("ime")} />
            </div>
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Priimek</label>
            <input type="text" required className="input" placeholder="Novak"
              value={form.priimek} onChange={set("priimek")} />
          </div>
        </div>

        <div>
          <label className="block text-base font-semibold mb-2">Ime kluba</label>
          <div className="relative">
            <Building2 className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input type="text" required className="input pl-12" placeholder="NK Olimpija mladi"
              value={form.imeKluba} onChange={set("imeKluba")} />
          </div>
        </div>

        <div>
          <label className="block text-base font-semibold mb-2">Email naslov</label>
          <div className="relative">
            <Mail className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input type="email" required autoComplete="email" className="input pl-12"
              placeholder="vase@email.si" value={form.email} onChange={set("email")} />
          </div>
        </div>

        <div>
          <label className="block text-base font-semibold mb-2">Geslo</label>
          <div className="relative">
            <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input type={prikaziGeslo ? "text" : "password"} required className="input pl-12 pr-12"
              placeholder="Vsaj 8 znakov" value={form.geslo} onChange={set("geslo")} />
            <button type="button" onClick={() => setPrikaziGeslo(v => !v)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              {prikaziGeslo ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-base font-semibold mb-2">Potrdi geslo</label>
          <div className="relative">
            <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input type={prikaziGeslo ? "text" : "password"} required className="input pl-12"
              placeholder="Ponovi geslo" value={form.geslo2} onChange={set("geslo2")} />
          </div>
        </div>

        <label className="flex items-start gap-2.5">
          <input
            type="checkbox"
            checked={soglasje}
            onChange={(e) => setSoglasje(e.target.checked)}
            className="mt-1 w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500/30 shrink-0"
          />
          <span className="text-base text-slate-600 dark:text-slate-400 leading-snug">
            Strinjam se s{" "}
            <Link href="/pogoji" target="_blank" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
              pogoji uporabe
            </Link>{" "}
            in{" "}
            <Link href="/zasebnost" target="_blank" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
              politiko zasebnosti
            </Link>
            , vključno s pogodbo o obdelavi osebnih podatkov.
          </span>
        </label>

        {napaka && (
          <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
            {napaka}
          </div>
        )}

        <button type="submit" disabled={loading || !soglasje} className="btn-primary w-full">
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Ustvarjam račun…
            </span>
          ) : (
            <>
              <UserPlus className="w-5 h-5" />
              Ustvari račun
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-base text-slate-600 dark:text-slate-400">
        Že imate račun?{" "}
        <Link href="/prijava" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
          Prijava
        </Link>
      </p>
    </div>
  );
}
