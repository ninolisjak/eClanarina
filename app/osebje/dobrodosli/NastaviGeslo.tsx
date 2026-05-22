"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Lock, CheckCircle } from "lucide-react";

export default function NastaviGeslo({ ime }: { ime: string }) {
  const router = useRouter();
  const [geslo, setGeslo] = useState("");
  const [potrdi, setPotrdi] = useState("");
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");

    if (geslo.length < 8) {
      setNapaka("Geslo mora imeti vsaj 8 znakov.");
      return;
    }
    if (geslo !== potrdi) {
      setNapaka("Gesli se ne ujemata.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: geslo });
    setLoading(false);

    if (error) {
      setNapaka("Napaka: " + error.message);
      return;
    }

    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md card p-10">
        <div className="flex justify-center mb-6">
          <div className="p-4 rounded-2xl bg-brand-50 dark:bg-brand-500/15">
            <CheckCircle className="w-10 h-10 text-brand-500" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-slate-900 dark:text-white text-center mb-1">
          Dobrodošli{ime ? `, ${ime}` : ""}!
        </h1>
        <p className="text-base text-slate-500 dark:text-slate-400 text-center mb-8">
          Nastavite geslo za vaš račun, da se boste lahko prijavili naslednjič.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-base font-semibold mb-2">Novo geslo</label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                className="input pl-12"
                placeholder="Vsaj 8 znakov"
                value={geslo}
                onChange={(e) => setGeslo(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          <div>
            <label className="block text-base font-semibold mb-2">Potrdi geslo</label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                className="input pl-12"
                placeholder="Ponovi geslo"
                value={potrdi}
                onChange={(e) => setPotrdi(e.target.value)}
              />
            </div>
          </div>

          {napaka && (
            <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
              {napaka}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Shranjujem…" : "Nastavi geslo in vstopi"}
          </button>
        </form>
      </div>
    </div>
  );
}
