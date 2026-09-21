"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Lock, Eye, EyeOff, CheckCircle2, KeyRound } from "lucide-react";

const POTEKLA =
  "Povezava je neveljavna ali je potekla. Zahtevajte novo povezavo za ponastavitev gesla.";

export default function PonastaviGesloPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [geslo, setGeslo] = useState("");
  const [geslo2, setGeslo2] = useState("");
  const [prikaziGeslo, setPrikaziGeslo] = useState(false);
  const [napaka, setNapaka] = useState("");
  const [pripravljen, setPripravljen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [koncano, setKoncano] = useState(false);
  const [prvaPrijava, setPrvaPrijava] = useState(false);

  // Iz povezave v e-pošti vzpostavimo sejo. Supabase glede na nastavitve projekta
  // vrne token v hashu (#access_token), kot ?token_hash ali kot ?code (PKCE),
  // zato pokrijemo vse tri — brskalniški odjemalec zna del tega pobrati sam.
  useEffect(() => {
    const supabase = createClient();
    let zivo = true;

    const sprejmi = (uporabnik: { id: string; email?: string | null } | null | undefined) => {
      if (!zivo || !uporabnik) return;
      setEmail(uporabnik.email ?? "");
      setPripravljen(true);
      setNapaka("");

      // Kdor kluba še nima, prihaja s povezave za prvo prijavo in ne ponastavlja
      // gesla, ampak ga nastavlja prvič — besedilo naj to pove.
      supabase
        .from("profili")
        .select("klub_id")
        .eq("id", uporabnik.id)
        .maybeSingle()
        .then(({ data }) => {
          if (zivo && !(data as { klub_id: string | null } | null)?.klub_id) setPrvaPrijava(true);
        });
    };

    const { data: narocnina } = supabase.auth.onAuthStateChange((_event, seja) => {
      if (seja) sprejmi(seja.user);
    });

    (async () => {
      const hash = new URLSearchParams(window.location.hash.replace("#", "?"));
      const query = new URLSearchParams(window.location.search);

      if (hash.get("error_description") || query.get("error_description")) {
        if (zivo) setNapaka(POTEKLA);
        return;
      }

      const accessToken = hash.get("access_token");
      if (accessToken) {
        const { data, error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: hash.get("refresh_token") ?? "",
        });
        if (!error && data.user) sprejmi(data.user);
        else await zadnjiPoskus();
        return;
      }

      const tokenHash = query.get("token_hash");
      if (tokenHash) {
        const { data, error } = await supabase.auth.verifyOtp({
          type: "recovery",
          token_hash: tokenHash,
        });
        if (!error && data.user) sprejmi(data.user);
        else await zadnjiPoskus();
        return;
      }

      const code = query.get("code");
      if (code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error && data.user) sprejmi(data.user);
        else await zadnjiPoskus();
        return;
      }

      await zadnjiPoskus();
    })();

    // Odjemalec je morda sejo vzpostavil že sam (detectSessionInUrl), zato pred
    // napako vedno še enkrat preverimo, ali seja obstaja.
    async function zadnjiPoskus() {
      const { data } = await supabase.auth.getSession();
      if (data.session) sprejmi(data.session.user);
      else if (zivo) setNapaka(POTEKLA);
    }

    return () => {
      zivo = false;
      narocnina.subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");

    if (geslo.length < 8) {
      setNapaka("Geslo mora imeti vsaj 8 znakov.");
      return;
    }
    if (geslo !== geslo2) {
      setNapaka("Gesli se ne ujemata.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: geslo });

    if (error) {
      setNapaka(
        error.message.toLowerCase().includes("same")
          ? "Novo geslo mora biti drugačno od prejšnjega."
          : "Gesla ni bilo mogoče shraniti. Poskusite znova."
      );
      setLoading(false);
      return;
    }

    setKoncano(true);
    setTimeout(() => {
      router.replace("/dashboard");
      router.refresh();
    }, 1500);
  };

  if (koncano) {
    return (
      <div className="card p-8 text-center">
        <CheckCircle2 className="w-12 h-12 text-brand-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          {prvaPrijava ? "Geslo je nastavljeno" : "Geslo je spremenjeno"}
        </h1>
        <p className="text-base text-slate-500 dark:text-slate-400">Preusmerjam vas v aplikacijo…</p>
      </div>
    );
  }

  return (
    <div className="card p-8">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
        {prvaPrijava ? "Dobrodošli!" : "Novo geslo"}
      </h1>
      <p className="text-base text-slate-500 dark:text-slate-400 mb-7">
        {pripravljen && email ? (
          <>
            {prvaPrijava ? "Nastavite geslo za " : "Nastavljate novo geslo za "}
            <span className="font-semibold text-slate-700 dark:text-slate-200">{email}</span>
            {prvaPrijava ? ". Z njim se boste prijavljali odslej naprej." : ""}
          </>
        ) : (
          "Vpišite novo geslo za svoj račun."
        )}
      </p>

      {napaka && (
        <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300 mb-5">
          {napaka}
        </div>
      )}

      {pripravljen ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-base font-semibold mb-2">
              {prvaPrijava ? "Geslo" : "Novo geslo"}
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type={prikaziGeslo ? "text" : "password"}
                required
                autoFocus
                autoComplete="new-password"
                className="input pl-12 pr-12"
                placeholder="Vsaj 8 znakov"
                value={geslo}
                onChange={(e) => setGeslo(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setPrikaziGeslo((v) => !v)}
                aria-label={prikaziGeslo ? "Skrij geslo" : "Prikaži geslo"}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {prikaziGeslo ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-base font-semibold mb-2">Ponovite geslo</label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type={prikaziGeslo ? "text" : "password"}
                required
                autoComplete="new-password"
                className="input pl-12"
                placeholder="Ponovite geslo"
                value={geslo2}
                onChange={(e) => setGeslo2(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Shranjujem…" : <><KeyRound className="w-5 h-5" /> {prvaPrijava ? "Nastavi geslo in nadaljuj" : "Shrani geslo"}</>}
          </button>
        </form>
      ) : napaka ? (
        <Link href="/pozabljeno-geslo" className="btn-primary w-full">
          Zahtevaj novo povezavo
        </Link>
      ) : (
        <p className="text-base text-slate-500 dark:text-slate-400">Preverjam povezavo…</p>
      )}
    </div>
  );
}
