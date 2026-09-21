"use client";

import { useState } from "react";
import StatusBadge from "./StatusBadge";
import EditClanModal from "./EditClanModal";
import BulkEditModal from "./BulkEditModal";
import { formatDate } from "@/lib/mockData";
import { Pencil, Trash2, Users, Search, ChevronUp, ChevronDown, ChevronsUpDown, Mail, Loader2 } from "lucide-react";
import PovabicClanaButton from "./PovabičlanaButton";
import { odstraniClana } from "@/app/actions/clani";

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
  selekcija_id: string | null;
  tip_clanarine_id: string | null;
  user_id: string | null;
  meseci_clanarine: number[] | null;
  clanarina_pavzirana: boolean | null;
  clanarina_pavza_do: string | null;
  clanarina_pavza_opomba: string | null;
  selekcije: { ime: string } | null;
  tipi_clanarin: { ime: string; cena: number } | null;
}

interface Props {
  seznam: Clan[];
  selekcije: Option[];
  tipi: Option[];
  lahkoUreja?: boolean;
}

type SortKey = "ime" | "selekcija" | "tip" | "status" | "datum_vpisa";
type SortDir = "asc" | "desc";

function SortIcon({ col, sortKey, sortDir }: { col: SortKey; sortKey: SortKey; sortDir: SortDir }) {
  if (col !== sortKey) return <ChevronsUpDown className="w-3.5 h-3.5 opacity-30" />;
  return sortDir === "asc"
    ? <ChevronUp className="w-3.5 h-3.5" />
    : <ChevronDown className="w-3.5 h-3.5" />;
}

export default function ClaniTable({ seznam, selekcije, tipi, lahkoUreja = true }: Props) {
  const [editClan, setEditClan] = useState<Clan | null>(null);
  const [deleteClan, setDeleteClan] = useState<Clan | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);
  const [iskanje, setIskanje] = useState("");
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [filterPortal, setFilterPortal] = useState<"z_portalom" | "brez_portala" | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("ime");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [bulkInviting, setBulkInviting] = useState(false);
  const [bulkInviteResult, setBulkInviteResult] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!deleteClan) return;
    setDeleting(true);
    const res = await odstraniClana(deleteClan.id);
    setDeleting(false);
    if (res.napaka) {
      alert(res.napaka);
    } else {
      setDeleteClan(null);
      setSelected(prev => { const n = new Set(prev); n.delete(deleteClan.id); return n; });
    }
  };

  const selectedClani = seznam.filter((m) => selected.has(m.id));
  const selectedBrezPortala = selectedClani.filter((m) => !m.user_id && m.email);

  const handleBulkInvite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (bulkInviting || selectedBrezPortala.length === 0) return;
    setBulkInviting(true);
    setBulkInviteResult(null);
    let uspesno = 0;
    for (const m of selectedBrezPortala) {
      const res = await fetch("/api/portal/povabi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clan_id: m.id }),
      });
      if (res.ok) uspesno++;
    }
    setBulkInviting(false);
    setBulkInviteResult(`Poslano ${uspesno} / ${selectedBrezPortala.length} vabil`);
    setTimeout(() => setBulkInviteResult(null), 4000);
  };

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(d => d === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const filtriran = seznam
    .filter((m) => {
      if (filterStatus && m.status !== filterStatus) return false;
      if (filterPortal === "z_portalom" && !m.user_id) return false;
      if (filterPortal === "brez_portala" && !!m.user_id) return false;
      if (!iskanje) return true;
      const q = iskanje.toLowerCase();
      return (
        m.ime.toLowerCase().includes(q) ||
        m.priimek.toLowerCase().includes(q) ||
        (m.email ?? "").toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      let av = "", bv = "";
      if (sortKey === "ime")        { av = `${a.priimek} ${a.ime}`;         bv = `${b.priimek} ${b.ime}`; }
      if (sortKey === "selekcija")  { av = a.selekcije?.ime ?? "";           bv = b.selekcije?.ime ?? ""; }
      if (sortKey === "tip")        { av = a.tipi_clanarin?.ime ?? "";       bv = b.tipi_clanarin?.ime ?? ""; }
      if (sortKey === "status")     { av = a.status;                         bv = b.status; }
      if (sortKey === "datum_vpisa"){ av = a.datum_vpisa;                    bv = b.datum_vpisa; }
      const cmp = av.localeCompare(bv, "sl");
      return sortDir === "asc" ? cmp : -cmp;
    });

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === filtriran.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtriran.map((m) => m.id)));
    }
  };

  const allChecked = filtriran.length > 0 && selected.size === filtriran.length;
  const someChecked = selected.size > 0 && selected.size < filtriran.length;

  return (
    <>
      <div className="card p-5 mb-6">
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Poišči člana po imenu ali emailu…"
            className="input pl-12"
            value={iskanje}
            onChange={(e) => setIskanje(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <button onClick={() => setFilterStatus(null)} className={`badge ${filterStatus === null ? "badge-info" : "badge-muted"}`}>Vsi ({seznam.length})</button>
          <button onClick={() => setFilterStatus("aktiven")} className={`badge ${filterStatus === "aktiven" ? "badge-success" : "badge-muted"}`}>Aktivni ({seznam.filter(m => m.status === "aktiven").length})</button>
          <button onClick={() => setFilterStatus("v_mirovanju")} className={`badge ${filterStatus === "v_mirovanju" ? "badge-warning" : "badge-muted"}`}>V mirovanju ({seznam.filter(m => m.status === "v_mirovanju").length})</button>
          <button onClick={() => setFilterStatus("neaktiven")} className={`badge ${filterStatus === "neaktiven" ? "badge-muted" : "badge-muted"}`}>Neaktivni ({seznam.filter(m => m.status === "neaktiven").length})</button>
          <span className="w-px h-5 bg-slate-200 dark:bg-dc-500 self-center" />
          <button onClick={() => setFilterPortal(filterPortal === "z_portalom" ? null : "z_portalom")} className={`badge ${filterPortal === "z_portalom" ? "badge-success" : "badge-muted"}`}>S portalom ({seznam.filter(m => !!m.user_id).length})</button>
          <button onClick={() => setFilterPortal(filterPortal === "brez_portala" ? null : "brez_portala")} className={`badge ${filterPortal === "brez_portala" ? "badge-info" : "badge-muted"}`}>Brez portala ({seznam.filter(m => !m.user_id).length})</button>
        </div>
      </div>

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
          {selectedBrezPortala.length > 0 && (
            <button
              onClick={handleBulkInvite}
              disabled={bulkInviting}
              className="btn-secondary py-1.5 px-4 text-sm flex items-center gap-2"
            >
              {bulkInviting
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : <Mail className="w-4 h-4" />
              }
              {bulkInviting
                ? "Pošiljam…"
                : `Pošlji vabila (${selectedBrezPortala.length})`
              }
            </button>
          )}
          {bulkInviteResult && (
            <span className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
              {bulkInviteResult}
            </span>
          )}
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
                {lahkoUreja && (
                  <th className="table-th w-10">
                    <input
                      type="checkbox"
                      checked={allChecked}
                      ref={(el) => { if (el) el.indeterminate = someChecked; }}
                      onChange={toggleAll}
                      className="w-4 h-4 rounded accent-brand-500 cursor-pointer"
                    />
                  </th>
                )}
                <th className="table-th">
                  <button onClick={() => toggleSort("ime")} className="flex items-center gap-1 hover:text-brand-600 dark:hover:text-brand-400 transition">
                    Ime in priimek <SortIcon col="ime" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                <th className="table-th">Kontakt</th>
                <th className="table-th">
                  <button onClick={() => toggleSort("selekcija")} className="flex items-center gap-1 hover:text-brand-600 dark:hover:text-brand-400 transition">
                    Selekcija <SortIcon col="selekcija" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                <th className="table-th">
                  <button onClick={() => toggleSort("tip")} className="flex items-center gap-1 hover:text-brand-600 dark:hover:text-brand-400 transition">
                    Članarina <SortIcon col="tip" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                <th className="table-th">
                  <button onClick={() => toggleSort("status")} className="flex items-center gap-1 hover:text-brand-600 dark:hover:text-brand-400 transition">
                    Status <SortIcon col="status" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                <th className="table-th">
                  <button onClick={() => toggleSort("datum_vpisa")} className="flex items-center gap-1 hover:text-brand-600 dark:hover:text-brand-400 transition">
                    Vpisan <SortIcon col="datum_vpisa" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                {lahkoUreja && <th className="table-th w-10" title="Portal">Portal</th>}
                {lahkoUreja && <th className="table-th w-10"></th>}
              </tr>
            </thead>
            <tbody>
              {filtriran.map((m) => (
                <tr
                  key={m.id}
                  className={`transition
                    ${lahkoUreja ? "cursor-pointer" : ""}
                    hover:bg-navy-50 dark:hover:bg-dc-400/40
                    ${selected.has(m.id)
                      ? "bg-brand-50 dark:bg-brand-500/10"
                      : ""
                    }`}
                  onClick={() => { if (lahkoUreja) toggleOne(m.id); }}
                >
                  {lahkoUreja && (
                    <td className="table-td" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selected.has(m.id)}
                        onChange={() => toggleOne(m.id)}
                        className="w-4 h-4 rounded accent-brand-500 cursor-pointer"
                      />
                    </td>
                  )}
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
                  <td className="table-td text-navy-700 dark:text-dc-100">{m.selekcije?.ime ?? "—"}</td>
                  <td className="table-td text-navy-500 dark:text-dc-200">{m.tipi_clanarin?.ime ?? "—"}</td>
                  <td className="table-td"><StatusBadge status={m.status} /></td>
                  <td className="table-td text-navy-500 dark:text-dc-200">{formatDate(m.datum_vpisa)}</td>
                  {lahkoUreja && (
                    <td className="table-td" onClick={(e) => e.stopPropagation()}>
                      <PovabicClanaButton
                        clanId={m.id}
                        email={m.email}
                        userIdLinked={!!m.user_id}
                      />
                    </td>
                  )}
                  {lahkoUreja && (
                    <td className="table-td" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setEditClan(m)}
                          className="p-2 rounded-lg transition
                                     text-navy-400 hover:text-brand-600 hover:bg-navy-100
                                     dark:text-dc-200 dark:hover:text-brand-400 dark:hover:bg-dc-400"
                          title="Uredi"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteClan(m)}
                          className="p-2 rounded-lg transition
                                     text-navy-400 hover:text-red-600 hover:bg-red-50
                                     dark:text-dc-200 dark:hover:text-red-400 dark:hover:bg-red-500/10"
                          title="Odstrani"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <EditClanModal
        clan={editClan}
        selekcije={selekcije}
        tipi={tipi}
        onClose={() => setEditClan(null)}
      />

      <BulkEditModal
        open={bulkOpen}
        ids={Array.from(selected)}
        selekcije={selekcije}
        tipi={tipi}
        onClose={() => { setBulkOpen(false); setSelected(new Set()); }}
        defaultSelekcija={selected.size === 1 ? (seznam.find(m => selected.has(m.id))?.selekcija_id ?? "") : undefined}
        defaultTip={selected.size === 1 ? (seznam.find(m => selected.has(m.id))?.tip_clanarine_id ?? "") : undefined}
      />

      {deleteClan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-dc-600 rounded-2xl shadow-xl border border-gray-200 dark:border-dc-400 w-full max-w-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-500/15 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Odstrani člana</h3>
                <p className="text-sm text-gray-500 dark:text-dc-200">To dejanje je nepovrntljivo.</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-dc-100 mb-6">
              Ali res želite odstraniti <strong>{deleteClan.ime} {deleteClan.priimek}</strong>?
              Skupaj z njim bodo izbrisani vsi povezani računi in plačila.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteClan(null)}
                disabled={deleting}
                className="flex-1 btn-secondary py-2 text-sm"
              >
                Prekliči
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-2 px-4 rounded-xl font-semibold text-sm text-white bg-red-500 hover:bg-red-600 disabled:opacity-50 transition"
              >
                {deleting ? "Odstranjujem…" : "Odstrani"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
