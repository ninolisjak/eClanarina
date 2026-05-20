"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Plus, Pencil, Trash2, Wallet } from "lucide-react";
import Modal from "./Modal";

interface Tip {
  id: string;
  ime: string;
  cena: number;
  obdobje: string;
  opis: string | null;
}

interface Props {
  klubId: string;
  tipi: Tip[];
}

const emptyForm = { ime: "", cena: "", obdobje: "mesecno", opis: "" };

const obdobjeLabel: Record<string, string> = {
  mesecno: "mesečno",
  polletno: "polletno",
  letno: "letno",
};

function formatEUR(n: number) {
  return new Intl.NumberFormat("sl-SI", { style: "currency", currency: "EUR" }).format(n);
}

export default function TipiClanarinManager({ klubId, tipi }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Tip | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState("");

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setNapaka("");
    setOpen(true);
  };

  const openEdit = (t: Tip) => {
    setEditing(t);
    setForm({
      ime: t.ime,
      cena: String(t.cena),
      obdobje: t.obdobje,
      opis: t.opis ?? "",
    });
    setNapaka("");
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setEditing(null);
    setNapaka("");
  };

  const set = (k: keyof typeof emptyForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");

    const cenaNum = parseFloat(form.cena.replace(",", "."));
    if (isNaN(cenaNum) || cenaNum < 0) {
      setNapaka("Vnesite veljaven znesek.");
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const payload = {
      klub_id: klubId,
      ime: form.ime,
      cena: cenaNum,
      obdobje: form.obdobje,
      opis: form.opis || null,
    };

    const { error } = editing
      ? await supabase.from("tipi_clanarin").update(payload).eq("id", editing.id)
      : await supabase.from("tipi_clanarin").insert(payload);

    setLoading(false);
    if (error) {
      setNapaka("Napaka: " + error.message);
      return;
    }
    close();
    router.refresh();
  };

  const handleDelete = async (t: Tip) => {
    if (!confirm(`Zbrisati tip "${t.ime}"? Člani s tem tipom bodo ostali brez tipa članarine.`)) return;
    const supabase = createClient();
    const { error } = await supabase.from("tipi_clanarin").delete().eq("id", t.id);
    if (error) {
      alert("Napaka: " + error.message);
      return;
    }
    router.refresh();
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-bold text-navy-900 dark:text-dc-50">Tipi članarin</h2>
          <p className="text-sm text-navy-500 dark:text-dc-200 mt-1">
            Vrste članarin in zneski, ki jih lahko dodelite članom.
          </p>
        </div>
        <button onClick={openNew} className="btn-primary">
          <Plus className="w-5 h-5" />
          Dodaj tip
        </button>
      </div>

      {tipi.length === 0 ? (
        <div className="text-center py-10 text-navy-500 dark:text-dc-200">
          <Wallet className="w-10 h-10 mx-auto mb-3 opacity-50" />
          <p>Še ni dodanih tipov članarin.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {tipi.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-4 p-4 rounded-xl border border-navy-100 dark:border-dc-900"
            >
              <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                <Wallet className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-navy-900 dark:text-dc-50 truncate">{t.ime}</div>
                <div className="text-sm text-navy-500 dark:text-dc-200">
                  {formatEUR(Number(t.cena))} · {obdobjeLabel[t.obdobje] ?? t.obdobje}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEdit(t)}
                  className="p-2 rounded-lg text-navy-400 hover:text-brand-600 hover:bg-navy-100 dark:text-dc-200 dark:hover:text-brand-400 dark:hover:bg-dc-400 transition"
                  title="Uredi"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(t)}
                  className="p-2 rounded-lg text-navy-400 hover:text-rose-600 hover:bg-rose-50 dark:text-dc-200 dark:hover:text-rose-300 dark:hover:bg-rose-500/15 transition"
                  title="Zbriši"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={close}
        title={editing ? "Uredi tip članarine" : "Nov tip članarine"}
        description="Določite ime, znesek in obdobje obračunavanja."
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-base font-semibold mb-2">Ime *</label>
            <input
              required
              className="input"
              value={form.ime}
              onChange={set("ime")}
              placeholder="npr. Mesečna članarina U13"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-base font-semibold mb-2">Znesek (€) *</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                className="input"
                value={form.cena}
                onChange={set("cena")}
                placeholder="30.00"
              />
            </div>
            <div>
              <label className="block text-base font-semibold mb-2">Obdobje *</label>
              <select className="input" value={form.obdobje} onChange={set("obdobje")}>
                <option value="mesecno">Mesečno</option>
                <option value="polletno">Polletno</option>
                <option value="letno">Letno</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-base font-semibold mb-2">Opis</label>
            <input
              className="input"
              value={form.opis}
              onChange={set("opis")}
              placeholder="Neobvezno"
            />
          </div>

          {napaka && (
            <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
              {napaka}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-navy-100 dark:border-dc-900">
            <button type="button" onClick={close} className="btn-secondary">Prekliči</button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? "Shranjujem…" : editing ? "Shrani spremembe" : "Ustvari tip"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
