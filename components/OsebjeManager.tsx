"use client";

import { useState } from "react";
import { UserCog, Mail, Copy, Check, Loader2, AlertCircle, ShieldCheck } from "lucide-react";
import { VLOGA_LABEL } from "@/lib/auth/roles";

interface Oseba {
  id: string;
  ime: string | null;
  priimek: string | null;
  vloga: string;
}

interface Props {
  osebje: Oseba[];
  trenutniId: string;
}

export default function OsebjeManager({ osebje, trenutniId }: Props) {
  const [email, setEmail] = useState("");
  const [ime, setIme] = useState("");
  const [priimek, setPriimek] = useState("");
  const [vloga, setVloga] = useState("blagajnik");
  const [status, setStatus] = useState<"idle" | "loading">("idle");
  const [napaka, setNapaka] = useState("");
  const [link, setLink] = useState("");
  const [kopirano, setKopirano] = useState(false);

  const povabi = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");
    setLink("");
    setStatus("loading");

    const res = await fetch("/api/osebje/povabi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, ime, priimek, vloga }),
    });
    const json = await res.json();
    setStatus("idle");

    if (!res.ok) {
      setNapaka(json.error ?? "Napaka pri vabilu.");
      return;
    }
    setLink(json.link ?? "");
    setEmail(""); setIme(""); setPriimek("");
  };

  const kopiraj = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setKopirano(true);
      setTimeout(() => setKopirano(false), 2000);
    } catch {}
  };

  return (
    <div className="card p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
          <UserCog className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-navy-900 dark:text-dc-50">Osebje</h2>
          <p className="text-sm text-navy-500 dark:text-dc-200">
            Povabite blagajnika ali trenerja. Vsak vidi le svoj del aplikacije.
          </p>
        </div>
      </div>

      {/* Seznam osebja */}
      <div className="space-y-2">
        {osebje.map((o) => {
          const ime = [o.ime, o.priimek].filter(Boolean).join(" ") || "Neimenovan uporabnik";
          return (
            <div
              key={o.id}
              className="flex items-center gap-3 px-4 py-3 rounded-xl
                         bg-navy-50 dark:bg-dc-700 border border-navy-100 dark:border-dc-900"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-brand-700
                              text-white grid place-items-center text-sm font-semibold shrink-0">
                {((o.ime?.[0] ?? "") + (o.priimek?.[0] ?? "")).toUpperCase() || "?"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-navy-900 dark:text-dc-50 truncate">
                  {ime}{o.id === trenutniId && <span className="text-navy-400 dark:text-dc-200 font-normal"> (vi)</span>}
                </div>
              </div>
              <span className="badge badge-info shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
                {VLOGA_LABEL[o.vloga] ?? o.vloga}
              </span>
            </div>
          );
        })}
      </div>

      {/* Vabilo */}
      <form onSubmit={povabi} className="space-y-4 pt-4 border-t border-navy-100 dark:border-dc-900">
        <div className="text-sm font-semibold text-navy-700 dark:text-dc-100">Povabi novega člana osebja</div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input className="input" placeholder="Ime" value={ime} onChange={(e) => setIme(e.target.value)} />
          <input className="input" placeholder="Priimek" value={priimek} onChange={(e) => setPriimek(e.target.value)} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="email"
            required
            className="input"
            placeholder="email@klub.si"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <select className="input" value={vloga} onChange={(e) => setVloga(e.target.value)}>
            <option value="blagajnik">Blagajnik (člani, plačila, sporočila)</option>
            <option value="trener">Trener (samo svoje selekcije)</option>
          </select>
        </div>

        {napaka && (
          <div className="flex items-start gap-2 p-3 rounded-xl
                          bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30
                          text-sm text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            {napaka}
          </div>
        )}

        <button type="submit" disabled={status === "loading"} className="btn-primary">
          {status === "loading"
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Pošiljam…</>
            : <><Mail className="w-4 h-4" /> Povabi</>}
        </button>
      </form>

      {/* Povezava za vabilo */}
      {link && (
        <div className="space-y-2 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10
                        border border-emerald-200 dark:border-emerald-500/30">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
            <Check className="w-4 h-4" /> Vabilo ustvarjeno
          </div>
          <p className="text-sm text-emerald-700/80 dark:text-emerald-300/80">
            Pošljite to povezavo povabljeni osebi (ali jo odprite v drugem oknu/brskalniku za test):
          </p>
          <div className="flex gap-2">
            <input readOnly className="input text-xs" value={link} onClick={(e) => e.currentTarget.select()} />
            <button type="button" onClick={kopiraj} className="btn-secondary shrink-0">
              {kopirano ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
