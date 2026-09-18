"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { urediPlacilo } from "@/app/actions/placila";
import { preveriSklic } from "@/lib/upn";
import { Pencil, Save } from "lucide-react";
import Modal from "./Modal";

interface PlaciloRow {
  id: string;
  znesek: number;
  namen: string | null;
  sklic: string | null;
  datum_placila: string | null;
  datum_zapadlosti: string | null;
  status: string;
  clani: { ime: string; priimek: string } | null;
}

interface Props {
  placilo: PlaciloRow;
}

export default function EditPlaciloModal({ placilo }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState("");
  const [form, setForm] = useState({
    znesek: String(placilo.znesek),
    namen: placilo.namen ?? "",
    sklic: placilo.sklic ?? "",
    datum_zapadlosti: placilo.datum_zapadlosti ?? "",
    datum_placila: placilo.datum_placila ?? "",
    status: placilo.status,
  });

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const close = () => {
    setOpen(false);
    setNapaka("");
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
    const { napaka: error } = await urediPlacilo(placilo.id, {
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
      <button onClick={() => setOpen(true)} className="btn-ghost text-sm" title="Uredi plačilo">
        <Pencil className="w-4 h-4" /> Uredi
      </button>

      <Modal
        open={open}
        onClose={close}
        title="Uredi plačilo"
        description={placilo.clani ? `${placilo.clani.ime} ${placilo.clani.priimek}` : ""}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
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
          </div>

          <div>
            <label className="block text-base font-semibold mb-2">Sklic</label>
            <input
              className="input font-mono"
              value={form.sklic}
              onChange={set("sklic")}
              placeholder="npr. SI00 2026-15"
            />
            <div className="text-sm text-navy-500 dark:text-dc-200 mt-1">
              Model + številke, npr. <span className="font-mono">SI00 2026-15</span>. Prazno = samodejni sklic.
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
              {loading ? "Shranjujem…" : (<><Save className="w-5 h-5" />Shrani spremembe</>)}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
