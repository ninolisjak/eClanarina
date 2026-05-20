"use client";

import { useState } from "react";
import StatusBadge from "./StatusBadge";
import EditClanModal from "./EditClanModal";
import BulkEditModal from "./BulkEditModal";
import { formatDate } from "@/lib/mockData";
import { Pencil, Users } from "lucide-react";

interface Option { id: string; ime: string; }

interface Clan {
  id: string;
  ime: string;
  priimek: string;
  email: string | null;
  telefon: string | null;
  datum_rojstva: string | null;
  status: string;
  datum_vpisa: string;
  sekcija_id: string | null;
  tip_clanarine_id: string | null;
  sekcije: { ime: string } | null;
  tipi_clanarin: { ime: string; cena: number } | null;
}

interface Props {
  seznam: Clan[];
  sekcije: Option[];
  tipi: Option[];
}

export default function ClaniTable({ seznam, sekcije, tipi }: Props) {
  const [editClan, setEditClan] = useState<Clan | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === seznam.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(seznam.map((m) => m.id)));
    }
  };

  const allChecked = seznam.length > 0 && selected.size === seznam.length;
  const someChecked = selected.size > 0 && selected.size < seznam.length;

  return (
    <>
      {selected.size > 0 && (
        <div className="flex items-center gap-4 px-5 py-3 mb-2
                        bg-brand-50 border border-brand-200 rounded-xl
                        dark:bg-brand-500/10 dark:border-brand-500/30">
          <span className="text-base font-semibold text-brand-700 dark:text-brand-300">
            {selected.size} {selected.size === 1 ? "član izbran" : "članov izbranih"}
          </span>
          <button onClick={() => setBulkOpen(true)} className="btn-primary py-1.5 px-4 text-sm">
            <Users className="w-4 h-4" />
            Skupinsko urejanje
          </button>
          <button
            onClick={() => setSelected(new Set())}
            className="btn-secondary py-1.5 px-4 text-sm ml-auto"
          >
            Prekliči izbor
          </button>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-navy-50 dark:bg-dc-700">
              <tr>
                <th className="table-th w-10">
                  <input
                    type="checkbox"
                    checked={allChecked}
                    ref={(el) => { if (el) el.indeterminate = someChecked; }}
                    onChange={toggleAll}
                    className="w-4 h-4 rounded accent-brand-500 cursor-pointer"
                  />
                </th>
                <th className="table-th">Ime in priimek</th>
                <th className="table-th">Kontakt</th>
                <th className="table-th">Sekcija</th>
                <th className="table-th">Članarina</th>
                <th className="table-th">Status</th>
                <th className="table-th">Vpisan</th>
                <th className="table-th w-10"></th>
              </tr>
            </thead>
            <tbody>
              {seznam.map((m) => (
                <tr
                  key={m.id}
                  className={`transition cursor-pointer
                    hover:bg-navy-50 dark:hover:bg-dc-400/40
                    ${selected.has(m.id)
                      ? "bg-brand-50 dark:bg-brand-500/10"
                      : ""
                    }`}
                  onClick={() => toggleOne(m.id)}
                >
                  <td className="table-td" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selected.has(m.id)}
                      onChange={() => toggleOne(m.id)}
                      className="w-4 h-4 rounded accent-brand-500 cursor-pointer"
                    />
                  </td>
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full grid place-items-center text-base font-semibold
                                      bg-navy-100 text-navy-700
                                      dark:bg-dc-400 dark:text-dc-50">
                        {m.ime[0]}{m.priimek[0]}
                      </div>
                      <div className="font-semibold text-navy-900 dark:text-dc-50">
                        {m.ime} {m.priimek}
                      </div>
                    </div>
                  </td>
                  <td className="table-td">
                    <div className="text-navy-800 dark:text-dc-50">{m.email ?? "—"}</div>
                    <div className="text-sm text-navy-400 dark:text-dc-200">{m.telefon ?? ""}</div>
                  </td>
                  <td className="table-td text-navy-700 dark:text-dc-100">{m.sekcije?.ime ?? "—"}</td>
                  <td className="table-td text-navy-500 dark:text-dc-200">{m.tipi_clanarin?.ime ?? "—"}</td>
                  <td className="table-td"><StatusBadge status={m.status} /></td>
                  <td className="table-td text-navy-500 dark:text-dc-200">{formatDate(m.datum_vpisa)}</td>
                  <td className="table-td" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => setEditClan(m)}
                      className="p-2 rounded-lg transition
                                 text-navy-400 hover:text-brand-600 hover:bg-navy-100
                                 dark:text-dc-200 dark:hover:text-brand-400 dark:hover:bg-dc-400"
                      title="Uredi"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <EditClanModal
        clan={editClan}
        sekcije={sekcije}
        tipi={tipi}
        onClose={() => setEditClan(null)}
      />

      <BulkEditModal
        open={bulkOpen}
        ids={Array.from(selected)}
        sekcije={sekcije}
        tipi={tipi}
        onClose={() => { setBulkOpen(false); setSelected(new Set()); }}
      />
    </>
  );
}
