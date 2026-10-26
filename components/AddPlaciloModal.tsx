"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { dodajPlacilo } from "@/app/actions/placila";
import { preveriSklic } from "@/lib/upn";
import { Plus, CreditCard, AlertTriangle } from "lucide-react";
import Modal from "./Modal";

function plusDni(dni: number): string {
  const d = new Date();
  d.setDate(d.getDate() + dni);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

interface Clan { id: string; ime: string; priimek: string; tip_clanarine_id: string | null; }
interface Tip { id: string; ime: string; cena: number; }

interface Props {
  klubId: string;
  clani: Clan[];
  tipi: Tip[];
  hasIban?: boolean;
}

const empty = {
  clan_id: "",
  znesek: "",
  namen: "",
  sklic: "",
  datum_zapadlosti: "",
  datum_placila: "",
  status: "neplacano",
};

export default function AddPlaciloModal({ klubId, clani, tipi, hasIban = true }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState("");

  const set = (k: keyof typeof empty) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  // Ko izberem člana, predlagaj znesek iz njegovega tipa članarine
  const onClanChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    const clan = clani.find((c) => c.id === id);
    const tip = clan?.tip_clanarine_id ? tipi.find((t) => t.id === clan.tip_clanarine_id) : null;
    setForm((f) => ({
      ...f,
      clan_id: id,
      znesek: tip ? String(tip.cena) : f.znesek,
      namen: tip && !f.namen ? `Članarina: ${tip.ime}` : f.namen,
    }));
  };

  const close = () => {
    setOpen(false);
    setNapaka("");
    setForm(empty);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");

    const cenaNum = parseFloat(form.znesek.replace(",", "."));
    if (isNaN(cenaNum) || cenaNum <= 0) {
      setNapaka("Vnesite veljaven znesek.");
      return;
    }
    if (form.sklic.trim()) {
      const sklicNapaka = preveriSklic(form.sklic);
      if (sklicNapaka) {
        setNapaka(sklicNapaka);
        return;
      }
    }

    setLoading(true);
    const { napaka: error } = await dodajPlacilo({
      clan_id: form.clan_id,
      znesek: cenaNum,
      namen: form.namen || null,
      sklic: form.sklic || null,
      datum_zapadlosti: form.datum_zapadlosti || null,
      datum_placila: form.status === "placano" ? (form.datum_placila || new Date().toISOString().slice(0, 10)) : (form.datum_placila || null),
      status: form.status,
    });

    setLoading(false);
    if (error) {
      setNapaka("Napaka: " + error);
      return;
    }
    close();
    router.refresh();
  };

  return (
    <>
      <button
        onClick={() => { setForm({ ...empty, datum_zapadlosti: plusDni(14) }); setOpen(true); }}
        className="btn-primary"
        disabled={clani.length === 0}
      >
        <Plus className="w-5 h-5" />
        Novo plačilo
      </button>

      <Modal
        open={open}
        onClose={close}
        title="Novo plačilo"
        description="Vnesite plačilo članarine ali drugega zneska."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {!hasIban && (
            <div className="flex items-center gap-3 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Ni nastavljenega IBANa.{" "}
                <a href="/dashboard/nastavitve" className="font-semibold underline hover:no-underline">
                  Pojdi na nastavitve →
                </a>
              </span>
            </div>
          )}
          <div>
            <label className="block text-base font-semibold mb-2">Član *</label>
            <select required className="input" value={form.clan_id} onChange={onClanChange}>
              <option value="">— izberi člana —</option>
              {clani.map((c) => (
                <option key={c.id} value={c.id}>{c.priimek} {c.ime}</option>
              ))}
            </select>
            {clani.length === 0 && (
              <div className="text-sm text-navy-500 dark:text-dc-200 mt-1">
                Najprej dodajte vsaj enega člana.
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-base font-semibold mb-2">Znesek (€) *</label>
              <input
                required
                type="number"
                step="0.01"
                min="0.01"
                className="input"
                value={form.znesek}
                onChange={set("znesek")}
                placeholder="30.00"
              />
            </div>
            <div>
              <label className="block text-base font-semibold mb-2">Status *</label>
              <select className="input" value={form.status} onChange={set("status")}>
                <option value="neplacano">Neplačano</option>
                <option value="placano">Plačano</option>
                <option value="delno">Delno plačano</option>
                <option value="zapadlo">Zapadlo</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-base font-semibold mb-2">Namen</label>
            <input
              className="input"
              value={form.namen}
              onChange={set("namen")}
              placeholder="npr. Članarina marec 2026"
              maxLength={42}
            />
            <div className="text-sm text-navy-500 dark:text-dc-200 mt-1">
              Prikaže se članu v banki (največ 42 znakov).
            </div>
          </div>

          <div>
            <label className="block text-base font-semibold mb-2">Sklic</label>
            <input
              className="input font-mono"
              value={form.sklic}
              onChange={set("sklic")}
              placeholder="samodejno (SI00 …)"
            />
            <div className="text-sm text-navy-500 dark:text-dc-200 mt-1">
              Pustite prazno — sistem dodeli sklic <span className="font-mono">SI00 077-02-2026</span> (številka člana, mesec, leto).
              Lahko vnesete svojega, npr. <span className="font-mono">SI00 2026-15</span>.
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-base font-semibold mb-2">Datum zapadlosti</label>
              <input type="date" className="input" value={form.datum_zapadlosti} onChange={set("datum_zapadlosti")} />
            </div>
            <div>
              <label className="block text-base font-semibold mb-2">Datum plačila</label>
              <input
                type="date"
                className="input"
                value={form.datum_placila}
                onChange={set("datum_placila")}
                disabled={form.status === "neplacano" || form.status === "zapadlo"}
              />
            </div>
          </div>

          {napaka && (
            <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
              {napaka}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-navy-100 dark:border-dc-900">
            <button type="button" onClick={close} className="btn-secondary">Prekliči</button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? "Shranjujem…" : (<><CreditCard className="w-5 h-5" />Shrani plačilo</>)}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
