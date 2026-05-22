"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Save } from "lucide-react";
import LogoutButton from "./LogoutButton";

interface Props {
  userId: string;
  ime: string;
  priimek: string;
  telefon: string;
}

export default function ProfilForm({ userId, ime, priimek, telefon }: Props) {
  const [form, setForm] = useState({ ime, priimek, telefon });
  const [loading, setLoading] = useState(false);
  const [sporocilo, setSporocilo] = useState<{ tip: "ok" | "napaka"; tekst: string } | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSave = async () => {
    setLoading(true);
    setSporocilo(null);
    const supabase = createClient();
    const { error } = await supabase
      .from("profili")
      .update({ ime: form.ime, priimek: form.priimek, telefon: form.telefon || null })
      .eq("id", userId);
    setLoading(false);
    setSporocilo(error
      ? { tip: "napaka", tekst: "Napaka: " + error.message }
      : { tip: "ok", tekst: "Podatki shranjeni." }
    );
  };

  const handleReset = () => {
    setForm({ ime, priimek, telefon });
    setSporocilo(null);
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-base font-semibold mb-2">Ime</label>
          <input className="input" value={form.ime} onChange={set("ime")} />
        </div>
        <div>
          <label className="block text-base font-semibold mb-2">Priimek</label>
          <input className="input" value={form.priimek} onChange={set("priimek")} />
        </div>
        <div>
          <label className="block text-base font-semibold mb-2">Telefon</label>
          <input className="input" value={form.telefon} onChange={set("telefon")} placeholder="+386 31 123 456" />
        </div>
      </div>

      {sporocilo && (
        <div className={`mt-4 rounded-xl p-4 text-base ${
          sporocilo.tip === "ok"
            ? "bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/30 text-green-700 dark:text-green-300"
            : "bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300"
        }`}>
          {sporocilo.tekst}
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 mt-6">
        <LogoutButton />
        <div className="flex gap-3 justify-end">
          <button onClick={handleReset} className="btn-secondary">Prekliči</button>
          <button onClick={handleSave} disabled={loading} className="btn-primary">
            <Save className="w-5 h-5" />{loading ? "Shranjujem…" : "Shrani"}
          </button>
        </div>
      </div>
    </>
  );
}
