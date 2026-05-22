"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Users } from "lucide-react";
import Modal from "./Modal";

interface Option { id: string; ime: string; }

interface Props {
  open: boolean;
  ids: string[];
  selekcije: Option[];
  tipi: Option[];
  onClose: () => void;
  defaultSelekcija?: string;
  defaultTip?: string;
}

export default function BulkEditModal({ open, ids, selekcije, tipi, onClose, defaultSelekcija, defaultTip }: Props) {
  const router = useRouter();
  const [selekcija_id, setSelekcijaId] = useState(ids.length === 1 ? (defaultSelekcija ?? "") : "");
  const [tip_clanarine_id, setTipId] = useState(ids.length === 1 ? (defaultTip ?? "") : "");
  const [loading, setLoading] = useState(false);
  const [napaka, setNapaka] = useState("");

  useEffect(() => {
    if (open) {
      setSelekcijaId(ids.length === 1 ? (defaultSelekcija ?? "") : "");
      setTipId(ids.length === 1 ? (defaultTip ?? "") : "");
      setNapaka("");
    }
  }, [open, ids, defaultSelekcija, defaultTip]);

  const close = () => {
    setSelekcijaId("");
    setTipId("");
    setNapaka("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selekcija_id && !tip_clanarine_id) {
      setNapaka("Izberite vsaj eno polje za spremembo.");
      return;
    }
    setNapaka("");
    setLoading(true);

    const patch: Record<string, string | null> = {};
    if (selekcija_id !== "") patch.selekcija_id = selekcija_id === "null_val" ? null : selekcija_id;
    if (tip_clanarine_id !== "") patch.tip_clanarine_id = tip_clanarine_id === "null_val" ? null : tip_clanarine_id;

    const supabase = createClient();
    const { error } = await supabase.from("clani").update(patch).in("id", ids);

    setLoading(false);

    if (error) {
      setNapaka("Napaka: " + error.message);
      return;
    }

    close();
    router.refresh();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={`Skupinsko urejanje (${ids.length} članov)`}
      description="Spremembe bodo veljale za vse izbrane člane. Prazno polje ostane nespremenjeno."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-base font-semibold mb-2">Premakni v selekcijo</label>
          <select className="input" value={selekcija_id} onChange={(e) => setSelekcijaId(e.target.value)}>
            <option value="">— ne spreminjaj —</option>
            <option value="null_val">— odstrani iz selekcije —</option>
            {selekcije.map((s) => (
              <option key={s.id} value={s.id}>{s.ime}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-base font-semibold mb-2">Nastavi tip članarine</label>
          <select className="input" value={tip_clanarine_id} onChange={(e) => setTipId(e.target.value)}>
            <option value="">— ne spreminjaj —</option>
            <option value="null_val">— odstrani tip —</option>
            {tipi.map((t) => (
              <option key={t.id} value={t.id}>{t.ime}</option>
            ))}
          </select>
        </div>

        {napaka && (
          <div className="bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
            {napaka}
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <button type="button" onClick={close} className="btn-secondary">Prekliči</button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Shranjujem…" : (<><Users className="w-5 h-5" />Uporabi za {ids.length} članov</>)}
          </button>
        </div>
      </form>
    </Modal>
  );
}
