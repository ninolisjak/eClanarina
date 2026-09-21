"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, User, Building2, Phone, Send, CheckCircle2 } from "lucide-react";

/**
 * Vstop v pilotni program. Računa se tu ne ustvari — prijava gre v `leads`,
 * ekipa jo odobri v /superadmin/leadi, uporabnik pa nato po e-pošti prejme
 * povezavo za prvo prijavo. Isti obrazec je na landingu kot SignupModal.
 */
export default function RegistracijaPage() {
  const [form, setForm] = useState({
    ime: "",
    priimek: "",
    imeKluba: "",
    email: "",
    telefon: "",
    spletnaStran: "",
  });
  const [soglasje, setSoglasje] = useState(false);
  const [napaka, setNapaka] = useState("");
  const [loading, setLoading] = useState(false);
  const [poslano, setPoslano] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");

    if (!soglasje) {
      setNapaka("Za prijavo se morate strinjati s pogoji uporabe in politiko zasebnosti.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/leads/prijava", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, soglasje }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNapaka(data.error || "Prijave ni bilo mogoče poslati. Poskusite znova.");
        setLoading(false);
        return;
      }
      setPoslano(true);
    } catch {
      setNapaka("Povezave s strežnikom ni bilo mogoče vzpostaviti. Poskusite znova.");
    } finally {
      setLoading(false);
    }
  };

  if (poslano) {
    return (
      <div className="card p-8 text-center">
        <CheckCircle2 className="w-12 h-12 text-brand-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Hvala za prijavo!</h1>
        <p className="text-base text-slate-500 dark:text-slate-400">
          Prijavo bomo pregledali v najkrajšem možnem času. Po odobritvi vam na{" "}
          <span className="font-semibold text-slate-700 dark:text-slate-200">{form.email}</span>{" "}
          pošljemo povezavo za prvo prijavo.
        </p>
        <Link href="/" className="btn-secondary w-full mt-7">
          Nazaj na domačo stran
        </Link>
      </div>
    );
  }

  return (
    <div className="card p-8">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Prijava v pilotni program</h1>
      <p className="text-base text-slate-500 dark:text-slate-400 mb-7">
        Prvi mesec je brezplačen. Izpolnite obrazec — prijavo pregledamo in vam pošljemo povezavo za prvo prijavo.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Past za bote: skrito polje, ki ga človek ne izpolni. */}
        <div aria-hidden="true" className="absolute left-[-9999px] w-px h-px overflow-hidden">
          <label htmlFor="reg-spletna-stran">Spletna stran</label>
          <input
            id="reg-spletna-stran"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.spletnaStran}
            onChange={set("spletnaStran")}
          />
        </div>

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
            <input type="email" required autoComplete="email" className="input pl-12" placeholder="vase@email.si"
              value={form.email} onChange={set("email")} />
          </div>
        </div>

        <div>
          <label className="block text-base font-semibold mb-2">
            Telefon <span className="font-normal text-slate-400">(neobvezno)</span>
          </label>
          <div className="relative">
            <Phone className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input type="tel" className="input pl-12" placeholder="040 123 456"
              value={form.telefon} onChange={set("telefon")} />
          </div>
        </div>

        <label className="flex items-start gap-3 text-base text-slate-600 dark:text-slate-400">
          <input
            type="checkbox"
            checked={soglasje}
            onChange={(e) => setSoglasje(e.target.checked)}
            className="mt-1 w-5 h-5 rounded border-navy-300 text-brand-500 focus:ring-brand-500/30"
          />
          <span>
            Strinjam se s{" "}
            <Link href="/pogoji" target="_blank" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
              pogoji uporabe
            </Link>{" "}
            in{" "}
            <Link href="/zasebnost" target="_blank" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
              politiko zasebnosti
            </Link>
            .
          </span>
        </label>

        {napaka && (
          <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
            {napaka}
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Pošiljam…" : <><Send className="w-5 h-5" /> Pošlji prijavo</>}
        </button>
      </form>

      <p className="mt-6 text-center text-base text-slate-600 dark:text-slate-400">
        Že imate račun?{" "}
        <Link href="/prijava" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
          Prijavite se
        </Link>
      </p>
    </div>
  );
}
