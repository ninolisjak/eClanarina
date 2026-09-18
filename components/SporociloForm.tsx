"use client";

import { useEffect, useMemo, useState } from "react";
import { Mail, Send, Users, AlertCircle, CheckCircle2, Settings } from "lucide-react";

interface Clan {
  id: string;
  ime: string;
  priimek: string;
  email: string | null;
  status: string;
  selekcija_id: string | null;
}

interface Selekcija { id: string; ime: string; }

interface Props {
  clani: Clan[];
  selekcije: Selekcija[];
}

type Target = "vsi" | "aktivni" | string; // "selekcija:<id>"

export default function SporociloForm({ clani, selekcije }: Props) {
  const [target, setTarget] = useState<Target>("vsi");
  const [naslov, setNaslov] = useState("");
  const [besedilo, setBesedilo] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const [emailConfigured, setEmailConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/email-status")
      .then((r) => r.json())
      .then((d) => setEmailConfigured(!!d.configured))
      .catch(() => setEmailConfigured(null));
  }, []);

  const prejemniki = useMemo(() => {
    let pool = clani;
    if (target === "aktivni") pool = clani.filter((c) => c.status === "aktiven");
    else if (target.startsWith("selekcija:")) {
      const sid = target.slice("selekcija:".length);
      pool = clani.filter((c) => c.selekcija_id === sid);
    }
    return pool.filter((c) => c.email && c.email.includes("@"));
  }, [clani, target]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);
    if (prejemniki.length === 0) {
      setResult({ ok: false, msg: "Noben izbrani prejemnik nima emaila." });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/posli-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          naslov,
          besedilo,
          prejemniki: prejemniki.map((c) => ({ email: c.email, ime: c.ime, priimek: c.priimek })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult({ ok: false, msg: data.error ?? "Napaka pri pošiljanju." });
      } else {
        const napake = data.napake?.length
          ? ` Napake: ${data.napake.slice(0, 3).join("; ")}${data.napake.length > 3 ? "…" : ""}`
          : "";
        setResult({
          ok: data.poslano > 0,
          msg: `Poslano ${data.poslano} od ${data.skupaj} prejemnikov.${napake}`,
        });
        if (data.poslano > 0) {
          setNaslov("");
          setBesedilo("");
        }
      }
    } catch (err: any) {
      setResult({ ok: false, msg: err?.message ?? "Napaka pri povezavi." });
    } finally {
      setLoading(false);
    }
  };

  const aktivniCount = clani.filter((c) => c.status === "aktiven").length;

  return (
    <form onSubmit={handleSend} className="card p-6 space-y-5">
      <div className="flex items-center gap-3 pb-4 border-b border-navy-100 dark:border-dc-900">
        <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
          <Mail className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-navy-900 dark:text-dc-50">Novo sporočilo</h2>
          <p className="text-sm text-navy-500 dark:text-dc-200">
            Pošiljanje preko emaila iz nastavljenega naslova.
          </p>
        </div>
      </div>

      {emailConfigured === false && (
        <div className="flex items-start gap-3 rounded-xl p-4 bg-amber-50 border border-amber-200 text-amber-800 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-200">
          <Settings className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-base">
            <strong>Email pošiljatelj ni nastavljen.</strong> Za pošiljanje sporočil dodajte spremenljivke{" "}
            <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20">SMTP_HOST</code>,{" "}
            <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20">SMTP_PORT</code>,{" "}
            <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20">EMAIL_USER</code>{" "}
            in{" "}
            <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20">EMAIL_PASS</code>{" "}
            v datoteko <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20">.env.local</code>.
          </div>
        </div>
      )}

      <div>
        <label className="block text-base font-semibold mb-2">Komu</label>
        <select
          className="input"
          value={target}
          onChange={(e) => setTarget(e.target.value as Target)}
        >
          <option value="vsi">Vsi člani ({clani.length})</option>
          <option value="aktivni">Samo aktivni člani ({aktivniCount})</option>
          {selekcije.map((s) => {
            const count = clani.filter((c) => c.selekcija_id === s.id).length;
            return (
              <option key={s.id} value={`selekcija:${s.id}`}>
                Selekcija: {s.ime} ({count})
              </option>
            );
          })}
        </select>
        <div className="text-sm text-navy-500 dark:text-dc-200 mt-2 flex items-center gap-2">
          <Users className="w-4 h-4" />
          Email bo poslan na <strong className="text-navy-700 dark:text-dc-50">{prejemniki.length}</strong> naslovov.
        </div>
      </div>

      <div>
        <label className="block text-base font-semibold mb-2">Naslov *</label>
        <input
          required
          className="input"
          value={naslov}
          onChange={(e) => setNaslov(e.target.value)}
          placeholder="npr. Trening v ponedeljek odpovedan"
        />
      </div>

      <div>
        <label className="block text-base font-semibold mb-2">Sporočilo *</label>
        <textarea
          required
          className="input min-h-[200px] resize-y"
          value={besedilo}
          onChange={(e) => setBesedilo(e.target.value)}
          placeholder="Spoštovani {ime},

…"
        />
        <div className="text-sm text-navy-500 dark:text-dc-200 mt-2">
          Lahko uporabite oznake:{" "}
          <code className="font-mono px-1.5 py-0.5 rounded bg-navy-100 dark:bg-dc-900">{"{ime}"}</code>,{" "}
          <code className="font-mono px-1.5 py-0.5 rounded bg-navy-100 dark:bg-dc-900">{"{priimek}"}</code>
        </div>
      </div>

      {result && (
        <div
          className={`flex items-start gap-3 rounded-xl p-4 text-base ${
            result.ok
              ? "bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-300"
              : "bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-300"
          }`}
        >
          {result.ok
            ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            : <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          }
          <span>{result.msg}</span>
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-3 border-t border-navy-100 dark:border-dc-900">
        <button
          type="submit"
          disabled={loading || prejemniki.length === 0}
          className="btn-primary"
        >
          {loading
            ? "Pošiljam…"
            : (<><Send className="w-5 h-5" />Pošlji sporočilo ({prejemniki.length})</>)
          }
        </button>
      </div>
    </form>
  );
}
