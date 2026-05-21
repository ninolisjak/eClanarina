"use client";

import { useEffect, useState } from "react";
import { Plus, Layers } from "lucide-react";
import Modal from "./Modal";
import { ustvariSelekcijo, urediSelekcijo } from "@/app/actions/selekcije";

interface Selekcija {
  id: string;
  ime: string;
  trener: string | null;
  termin: string | null;
}

interface Props {
  klubId: string;
  /** When set, the modal is in edit mode. */
  selekcija?: Selekcija | null;
  /** Controlled open state. If omitted, modal renders its own trigger button. */
  open?: boolean;
  onClose?: () => void;
}

const empty = { ime: "", trener: "", termin: "" };

export default function SelekcijaModal({ klubId, selekcija, open, onClose }: Props) {
  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = isControlled ? open! : internalOpen;
  const isEdit = !!selekcija;

  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState("");

  useEffect(() => {
    if (selekcija) {
      setForm({
        ime: selekcija.ime,
        trener: selekcija.trener ?? "",
        termin: selekcija.termin ?? "",
      });
    } else if (!isOpen) {
      setForm(empty);
    }
  }, [selekcija, isOpen]);

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const close = () => {
    setNapaka("");
    if (!isEdit) setForm(empty);
    if (isControlled) onClose?.();
    else setInternalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");
    setLoading(true);

    const payload = { klub_id: klubId, ime: form.ime, trener: form.trener || null, termin: form.termin || null };

    const { error } = isEdit && selekcija
      ? await urediSelekcijo(selekcija.id, payload)
      : await ustvariSelekcijo(payload);

    setLoading(false);

    if (error) {
      setNapaka("Napaka: " + error);
      return;
    }

    close();
  };

  return (
    <>
      {!isControlled && (
        <button onClick={() => setInternalOpen(true)} className="btn-primary">
          <Plus className="w-5 h-5" />
          Dodaj selekcijo
        </button>
      )}

      <Modal
        open={isOpen}
        onClose={close}
        title={isEdit ? "Uredi selekcijo" : "Nova selekcija"}
        description={
          isEdit
            ? "Spremenite ime, trenerja ali termin treningov."
            : "Skupina ali selekcija znotraj vašega kluba (npr. U13, Veterani, Šola nogometa)."
        }
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-base font-semibold mb-2">Ime selekcije *</label>
            <input
              required
              className="input"
              value={form.ime}
              onChange={set("ime")}
              placeholder="npr. U13 – nogomet"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-base font-semibold mb-2">Trener</label>
            <input className="input" value={form.trener} onChange={set("trener")} placeholder="Ime in priimek trenerja" />
          </div>

          <div>
            <label className="block text-base font-semibold mb-2">Termin treningov</label>
            <input className="input" value={form.termin} onChange={set("termin")} placeholder="npr. Pon, sre, pet · 17:00" />
          </div>

          {napaka && (
            <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
              {napaka}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button type="button" onClick={close} className="btn-secondary">Prekliči</button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading
                ? "Shranjujem…"
                : isEdit
                  ? "Shrani spremembe"
                  : (<><Layers className="w-5 h-5" />Ustvari selekcijo</>)
              }
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
