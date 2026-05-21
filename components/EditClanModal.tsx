"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { UserCog } from "lucide-react";
import Modal from "./Modal";

interface Option { id: string; ime: string; }

interface Clan {
  id: string;
  ime: string;
  priimek: string;
  email: string | null;
  telefon: string | null;
  datum_rojstva: string | null;
  status: string;
  selekcija_id: string | null;
  tip_clanarine_id: string | null;
}

interface Props {
  clan: Clan | null;
  selekcije: Option[];
  tipi: Option[];
  onClose: () => void;
}

export default function EditClanModal({ clan, selekcije, tipi, onClose }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({
    ime: "", priimek: "", email: "", telefon: "",
    datum_rojstva: "", selekcija_id: "", tip_clanarine_id: "", status: "aktiven",
  });
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState("");

  useEffect(() => {
    if (clan) {
      setForm({
        ime: clan.ime,
        priimek: clan.priimek,
        email: clan.email ?? "",
        telefon: clan.telefon ?? "",
        datum_rojstva: clan.datum_rojstva ?? "",
        selekcija_id: clan.selekcija_id ?? "",
        tip_clanarine_id: clan.tip_clanarine_id ?? "",
        status: clan.status,
      });
      setNapaka("");
    }
  }, [clan]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clan) return;
    setNapaka("");
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.from("clani").update({
      ime: form.ime,
      priimek: form.priimek,
      email: form.email || null,
      telefon: form.telefon || null,
      datum_rojstva: form.datum_rojstva || null,
      selekcija_id: form.selekcija_id || null,
      tip_clanarine_id: form.tip_clanarine_id || null,
      status: form.status,
    }).eq("id", clan.id);

    setLoading(false);

    if (error) {
      setNapaka("Napaka: " + error.message);
      return;
    }

    onClose();
    router.refresh();
  };

  return (
    <Modal
      open={!!clan}
      onClose={onClose}
      title="Uredi člana"
      description="Spremenite podatke člana."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-base font-semibold mb-2">Ime *</label>
            <input required className="input" value={form.ime} onChange={set("ime")} />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Priimek *</label>
            <input required className="input" value={form.priimek} onChange={set("priimek")} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-base font-semibold mb-2">Email</label>
            <input type="email" className="input" value={form.email} onChange={set("email")} />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Telefon</label>
            <input type="tel" className="input" value={form.telefon} onChange={set("telefon")} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-base font-semibold mb-2">Datum rojstva</label>
            <input type="date" className="input" value={form.datum_rojstva} onChange={set("datum_rojstva")} />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Status</label>
            <select className="input" value={form.status} onChange={set("status")}>
              <option value="aktiven">Aktiven</option>
              <option value="v_mirovanju">V mirovanju</option>
              <option value="neaktiven">Neaktiven</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-base font-semibold mb-2">Selekcija</label>
            <select className="input" value={form.selekcija_id} onChange={set("selekcija_id")}>
              <option value="">— brez —</option>
              {selekcije.map((s) => (
                <option key={s.id} value={s.id}>{s.ime}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-base font-semibold mb-2">Tip članarine</label>
            <select className="input" value={form.tip_clanarine_id} onChange={set("tip_clanarine_id")}>
              <option value="">— brez —</option>
              {tipi.map((t) => (
                <option key={t.id} value={t.id}>{t.ime}</option>
              ))}
            </select>
          </div>
        </div>

        {napaka && (
          <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
            {napaka}
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <button type="button" onClick={onClose} className="btn-secondary">Prekliči</button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Shranjujem…" : (<><UserCog className="w-5 h-5" />Shrani spremembe</>)}
          </button>
        </div>
      </form>
    </Modal>
  );
}
