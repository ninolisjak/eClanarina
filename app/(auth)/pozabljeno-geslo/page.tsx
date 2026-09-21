"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Mail, Send, ArrowLeft, CheckCircle2 } from "lucide-react";

export default function PozabljenoGesloPage() {
  const [email, setEmail] = useState("");
  const [napaka, setNapaka] = useState("");
  const [poslano, setPoslano] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/ponastavi-geslo`,
    });

    setLoading(false);

    if (error) {
      setNapaka("Povezave ni bilo mogoče poslati. Poskusite znova čez nekaj minut.");
      return;
    }

    // Namenoma ne razkrijemo, ali račun s tem naslovom obstaja.
    setPoslano(true);
  };

  if (poslano) {
    return (
      <div className="card p-8 text-center">
        <CheckCircle2 className="w-12 h-12 text-brand-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Preverite e-pošto</h1>
        <p className="text-base text-slate-500 dark:text-slate-400">
          Če za <span className="font-semibold text-slate-700 dark:text-slate-200">{email}</span> obstaja
          račun, smo poslali povezavo za ponastavitev gesla. Povezava velja 1 uro.
        </p>
        <p className="mt-4 text-base text-slate-500 dark:text-slate-400">
          Sporočila ni? Poglejte še med neželeno pošto.
        </p>
        <Link href="/prijava" className="btn-secondary w-full mt-7">
          <ArrowLeft className="w-5 h-5" />
          Nazaj na prijavo
        </Link>
      </div>
    );
  }

  return (
    <div className="card p-8">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Pozabljeno geslo</h1>
      <p className="text-base text-slate-500 dark:text-slate-400 mb-7">
        Vpišite svoj email naslov in poslali vam bomo povezavo za nastavitev novega gesla.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-base font-semibold mb-2">Email naslov</label>
          <div className="relative">
            <Mail className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              autoComplete="email"
              autoFocus
              className="input pl-12"
              placeholder="vase@email.si"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        {napaka && (
          <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
            {napaka}
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Pošiljam…" : <><Send className="w-5 h-5" /> Pošlji povezavo</>}
        </button>
      </form>

      <p className="mt-6 text-center text-base text-slate-600 dark:text-slate-400">
        <Link href="/prijava" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
          Nazaj na prijavo
        </Link>
      </p>
    </div>
  );
}
