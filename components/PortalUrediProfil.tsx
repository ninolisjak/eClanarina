"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Pencil, X, Loader2, Check } from "lucide-react";

interface Props {
  clanId: string;
  telefon: string | null;
  email: string | null;
}

export default function PortalUrediProfil({ clanId, telefon, email }: Props) {
  const [open, setOpen] = useState(false);
  const [noviTelefon, setNoviTelefon] = useState(telefon ?? "");
  const [noviEmail, setNoviEmail] = useState(email ?? "");
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState<string | null>(null);
  const [uspeh, setUspeh] = useState(false);

  const shrani = async () => {
    setLoading(true);
    setNapaka(null);

    const supabase = createClient();
    const { error } = await supabase
      .from("clani")
      .update({ telefon: noviTelefon || null, email: noviEmail || null })
      .eq("id", clanId);

    setLoading(false);
    if (error) {
      setNapaka("Napaka pri shranjevanju. Poskusite znova.");
      return;
    }

    setUspeh(true);
    setTimeout(() => {
      setOpen(false);
      setUspeh(false);
      // Refresh server data
      window.location.reload();
    }, 800);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 text-sm text-brand-600 dark:text-brand-400
                   hover:underline font-medium"
      >
        <Pencil className="w-3.5 h-3.5" /> Uredi kontaktne podatke
      </button>
    );
  }

  return (
    <div className="mt-5 pt-5 border-t border-navy-100 dark:border-dc-600 space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-navy-700 dark:text-dc-100">Uredi kontaktne podatke</span>
        <button
          onClick={() => { setOpen(false); setNapaka(null); }}
          className="p-1.5 rounded-lg text-navy-400 hover:bg-navy-100 dark:hover:bg-dc-500 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-navy-500 dark:text-dc-300 mb-1.5">E-pošta</label>
          <input
            type="email"
            value={noviEmail}
            onChange={(e) => setNoviEmail(e.target.value)}
            placeholder="ime@primer.si"
            className="input"
          />
        </div>
        <div>
          <label className="block text-sm text-navy-500 dark:text-dc-300 mb-1.5">Telefon</label>
          <input
            type="tel"
            value={noviTelefon}
            onChange={(e) => setNoviTelefon(e.target.value)}
            placeholder="+386 41 123 456"
            className="input"
          />
        </div>
      </div>

      {napaka && (
        <div className="text-sm text-rose-600 dark:text-rose-400">{napaka}</div>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={shrani}
          disabled={loading || uspeh}
          className="btn-primary py-2 px-5 text-sm disabled:opacity-70"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {uspeh && <Check className="w-4 h-4" />}
          {!loading && !uspeh && "Shrani"}
          {loading && "Shranjujem…"}
          {uspeh && "Shranjeno"}
        </button>
        <button
          onClick={() => { setOpen(false); setNapaka(null); }}
          className="btn-secondary py-2 px-5 text-sm"
        >
          Prekliči
        </button>
      </div>
    </div>
  );
}
