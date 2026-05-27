"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import SelekcijaModal from "./SelekcijaModal";
import { zbrisiSelekcijo } from "@/app/actions/selekcije";

interface Selekcija {
  id: string;
  ime: string;
  trener: string | null;
  termin: string | null;
  trener_id?: string | null;
}

interface Trener { id: string; ime: string; }

interface Props {
  klubId: string;
  selekcija: Selekcija;
  trenerji?: Trener[];
  /** Visual variant. "icons" = compact icon buttons (for cards). "buttons" = labeled buttons (for detail header). */
  variant?: "icons" | "buttons";
  /** Where to navigate after successful delete. If omitted, only refreshes. */
  redirectOnDelete?: string;
}

export default function SelekcijaActions({ klubId, selekcija, trenerji = [], variant = "icons", redirectOnDelete }: Props) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Zbrisati selekcijo "${selekcija.ime}"? Člani v tej selekciji bodo ostali brez selekcije.`)) return;
    setDeleting(true);
    const { error } = await zbrisiSelekcijo(selekcija.id, klubId);
    setDeleting(false);
    if (error) {
      alert("Napaka: " + error);
      return;
    }
    if (redirectOnDelete) {
      router.push(redirectOnDelete);
    }
  };

  const stop = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  if (variant === "buttons") {
    return (
      <>
        <div className="flex gap-2">
          <button onClick={() => setEditOpen(true)} className="btn-secondary">
            <Pencil className="w-4 h-4" />
            Uredi
          </button>
          <button onClick={handleDelete} disabled={deleting} className="btn-secondary text-rose-600 dark:text-rose-400">
            <Trash2 className="w-4 h-4" />
            {deleting ? "Brišem…" : "Zbriši"}
          </button>
        </div>
        <SelekcijaModal
          klubId={klubId}
          selekcija={selekcija}
          trenerji={trenerji}
          open={editOpen}
          onClose={() => setEditOpen(false)}
        />
      </>
    );
  }

  return (
    <>
      <div className="flex items-center gap-1" onClick={stop}>
        <button
          onClick={(e) => { stop(e); setEditOpen(true); }}
          className="p-2 rounded-lg text-navy-400 hover:text-brand-600 hover:bg-navy-100 dark:text-dc-200 dark:hover:text-brand-400 dark:hover:bg-dc-400 transition"
          title="Uredi selekcijo"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          onClick={(e) => { stop(e); handleDelete(); }}
          disabled={deleting}
          className="p-2 rounded-lg text-navy-400 hover:text-rose-600 hover:bg-rose-50 dark:text-dc-200 dark:hover:text-rose-300 dark:hover:bg-rose-500/15 transition"
          title="Zbriši selekcijo"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      <SelekcijaModal
        klubId={klubId}
        selekcija={selekcija}
        open={editOpen}
        onClose={() => setEditOpen(false)}
      />
    </>
  );
}
