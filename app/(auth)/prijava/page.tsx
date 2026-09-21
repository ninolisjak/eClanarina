"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Mail, Lock, LogIn, Eye, EyeOff } from "lucide-react";

export default function PrijavaPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [geslo, setGeslo] = useState("");
  const [prikaziGeslo, setPrikaziGeslo] = useState(false);
  const [napaka, setNapaka] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password: geslo });

    if (error) {
      setNapaka("Napačen email ali geslo. Poskusite znova.");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="card p-8">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Dobrodošli nazaj</h1>
      <p className="text-base text-slate-500 dark:text-slate-400 mb-7">
        Vpišite se v svojo nadzorno ploščo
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
              className="input pl-12"
              placeholder="vase@email.si"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-base font-semibold">Geslo</label>
            <Link
              href="/pozabljeno-geslo"
              className="text-base font-medium text-brand-600 hover:underline dark:text-brand-400"
            >
              Pozabljeno geslo?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type={prikaziGeslo ? "text" : "password"}
              required
              autoComplete="current-password"
              className="input pl-12 pr-12"
              placeholder="••••••••"
              value={geslo}
              onChange={(e) => setGeslo(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setPrikaziGeslo((v) => !v)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              {prikaziGeslo ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {napaka && (
          <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
            {napaka}
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Prijavljam…
            </span>
          ) : (
            <>
              <LogIn className="w-5 h-5" />
              Prijava
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-base text-slate-600 dark:text-slate-400">
        Nimate računa?{" "}
        <Link href="/registracija" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
          Prijavite svoj klub
        </Link>
      </p>
    </div>
  );
}
