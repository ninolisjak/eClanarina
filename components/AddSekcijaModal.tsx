"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Plus, Layers } from "lucide-react";
import Modal from "./Modal";

const empty = { ime: "", trener: "", termin: "" };

export default function AddSekcijaModal({ klubId }: { klubId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState("");

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const close = () => {
    setOpen(false);
    setNapaka("");
    setForm(empty);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNapaka("");
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.from("sekcije").insert({
      klub_id: klubId,
      ime: form.ime,
      trener: form.trener || null,
      termin: form.termin || null,
    });

    setLoading(false);

    if (error) {
      setNapaka("Napaka: " + error.message);
      return;
    }

    close();
    router.refresh();
  };

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-primary">
        <Plus className="w-5 h-5" />
        Dodaj sekcijo
      </button>

      <Modal
        open={open}
        onClose={close}
        title="Nova sekcija"
        description="Skupina ali selekcija znotraj vašega kluba (npr. U13, Veterani, Šola nogometa)."
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-base font-semibold mb-2">Ime sekcije *</label>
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
            <input
              className="input"
              value={form.termin}
              onChange={set("termin")}
              placeholder="npr. Pon, sre, pet · 17:00"
            />
          </div>

          {napaka && (
            <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
              {napaka}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button type="button" onClick={close} className="btn-secondary">Prekliči</button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? "Shranjujem…" : (<><Layers className="w-5 h-5" />Ustvari sekcijo</>)}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
