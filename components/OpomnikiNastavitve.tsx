"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Bell, Save, CheckCircle2 } from "lucide-react";

const DEFAULT_BESEDILO =
  `Spoštovani {ime} {priimek},\n\nobveščamo vas, da imate odprto plačilo članarine v znesku {znesek} €.\nRok za plačilo: {rok}.\n\nHvala za razumevanje.\n\nLep pozdrav,\n{klub}`;

interface Props {
  klubId: string;
  nastavitve: {
    aktiven: boolean;
    dni_pred: number;
    poslji_zapadle: boolean;
    predmet: string;
    besedilo: string;
  } | null;
}

export default function OpomnikiNastavitve({ klubId, nastavitve }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({
    aktiven:        nastavitve?.aktiven        ?? false,
    dni_pred:       nastavitve?.dni_pred       ?? 7,
    poslji_zapadle: nastavitve?.poslji_zapadle ?? true,
    predmet:        nastavitve?.predmet        ?? "Opomnik za plačilo članarine",
    besedilo:       nastavitve?.besedilo       ?? DEFAULT_BESEDILO,
  });
  const [loading, setLoading]   = useState(false);
  const [napaka,  setNapaka]    = useState("");
  const [uspeh,   setUspeh]     = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");
    setUspeh(false);
    setLoading(true);

    const supabase = createClient();
    const payload = { ...form, klub_id: klubId };

    const { error } = await supabase
      .from("opomniki_nastavitve")
      .upsert(payload, { onConflict: "klub_id" });

    setLoading(false);
    if (error) { setNapaka("Napaka: " + error.message); return; }
    setUspeh(true);
    setTimeout(() => setUspeh(false), 3000);
    router.refresh();
  };

  return (
    <div className="card p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 rounded-xl bg-brand-50 dark:bg-brand-500/15 text-brand-600 dark:text-brand-400">
          <Bell className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-navy-900 dark:text-dc-50">Avtomatski opomniki</h2>
          <p className="text-sm text-navy-500 dark:text-dc-200">Sistem dnevno pošlje email opomnik članom z odprtimi plačili.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Enable toggle */}
        <label className="flex items-center gap-3 cursor-pointer">
          <div className="relative">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={form.aktiven}
              onChange={(e) => setForm((f) => ({ ...f, aktiven: e.target.checked }))}
            />
            <div className="w-11 h-6 bg-slate-200 dark:bg-dc-600 rounded-full peer
                            peer-checked:bg-brand-500 transition-colors" />
            <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow
                            transition-transform peer-checked:translate-x-5" />
          </div>
          <span className="font-semibold text-navy-900 dark:text-dc-50">
            {form.aktiven ? "Opomniki so vklopljeni" : "Opomniki so izklopljeni"}
          </span>
        </label>

        {form.aktiven && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-base font-semibold mb-2">
                  Pošlji opomnik X dni pred zapadlostjo
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  className="input"
                  value={form.dni_pred}
                  onChange={(e) => setForm((f) => ({ ...f, dni_pred: Number(e.target.value) }))}
                />
                <p className="text-sm text-navy-400 dark:text-dc-300 mt-1">0 = samo na dan zapadlosti</p>
              </div>
              <div className="flex items-center gap-3 pt-8">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-brand-500"
                    checked={form.poslji_zapadle}
                    onChange={(e) => setForm((f) => ({ ...f, poslji_zapadle: e.target.checked }))}
                  />
                  <span className="font-medium text-navy-900 dark:text-dc-50">Pošlji tudi za že zapadla plačila</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-base font-semibold mb-2">Zadeva emaila</label>
              <input
                type="text"
                className="input"
                value={form.predmet}
                onChange={(e) => setForm((f) => ({ ...f, predmet: e.target.value }))}
              />
            </div>

            <div>
              <label className="block text-base font-semibold mb-2">Besedilo sporočila</label>
              <textarea
                rows={8}
                className="input font-mono text-sm"
                value={form.besedilo}
                onChange={(e) => setForm((f) => ({ ...f, besedilo: e.target.value }))}
              />
              <p className="text-sm text-navy-400 dark:text-dc-300 mt-1">
                Spremenljivke: <code className="font-mono bg-navy-100 dark:bg-dc-600 px-1 rounded">{"{ime}"}</code>{" "}
                <code className="font-mono bg-navy-100 dark:bg-dc-600 px-1 rounded">{"{priimek}"}</code>{" "}
                <code className="font-mono bg-navy-100 dark:bg-dc-600 px-1 rounded">{"{znesek}"}</code>{" "}
                <code className="font-mono bg-navy-100 dark:bg-dc-600 px-1 rounded">{"{rok}"}</code>{" "}
                <code className="font-mono bg-navy-100 dark:bg-dc-600 px-1 rounded">{"{namen}"}</code>{" "}
                <code className="font-mono bg-navy-100 dark:bg-dc-600 px-1 rounded">{"{klub}"}</code>
              </p>
            </div>
          </>
        )}

        {napaka && (
          <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
            {napaka}
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
          {uspeh ? (
            <span className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold">
              <CheckCircle2 className="w-5 h-5" /> Shranjeno
            </span>
          ) : <span />}
          <button type="submit" disabled={loading} className="btn-primary">
            <Save className="w-5 h-5" />
            {loading ? "Shranjujem…" : "Shrani"}
          </button>
        </div>
      </form>
    </div>
  );
}
