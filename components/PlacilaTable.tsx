"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StatusBadge from "./StatusBadge";
import UpnQrModal from "./UpnQrModal";
import EditPlaciloModal from "./EditPlaciloModal";
import { formatEUR, formatDate } from "@/lib/mockData";
import { QrCode, CheckCircle2, XCircle, Clock, Trash2, Check, MailCheck, PieChart } from "lucide-react";
import { zbrisiPlacilo, oznaciPlacano, posljiUpnEmail } from "@/app/actions/placila";

interface PlaciloRow {
  id: string;
  znesek: number;
  namen: string | null;
  sklic: string | null;
  datum_placila: string | null;
  datum_zapadlosti: string | null;
  status: string;
  upn_poslan_at?: string | null;
  clani: { ime: string; priimek: string; email?: string | null } | null;
}

interface Klub {
  ime: string;
  iban: string | null;
  naslov: string | null;
  posta: string | null;
}

interface Props {
  seznam: PlaciloRow[];
  klub: Klub;
}

export default function PlacilaTable({ seznam, klub }: Props) {
  const router = useRouter();
  const [filter, setFilter] = useState<string | null>(null);
  const [qrPlacilo, setQrPlacilo] = useState<PlaciloRow | null>(null);
  const [deletePlacilo, setDeletePlacilo] = useState<PlaciloRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [oznacujem, setOznacujem] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!deletePlacilo) return;
    setDeleting(true);
    const res = await zbrisiPlacilo(deletePlacilo.id);
    setDeleting(false);
    if (res.napaka) {
      alert(res.napaka);
    } else {
      setDeletePlacilo(null);
      router.refresh();
    }
  };

  const handleOznaciPlacano = async (p: PlaciloRow) => {
    setOznacujem(p.id);
    const res = await oznaciPlacano(p.id);
    setOznacujem(null);
    if (res.napaka) alert(res.napaka);
    else router.refresh();
  };

  const placana   = seznam.filter(p => p.status === "placano");
  const zapadli   = seznam.filter(p => p.status === "zapadlo");
  const neplacani = seznam.filter(p => p.status === "neplacano");
  const delna     = seznam.filter(p => p.status === "delno");

  const filtriran = filter ? seznam.filter(p => p.status === filter) : seznam;

  return (
    <>
      <div className="card p-5 mb-6">
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setFilter(null)} className={`badge ${filter === null ? "badge-info" : "badge-muted"}`}>
            Vsa ({seznam.length})
          </button>
          <button onClick={() => setFilter("placano")} className={`badge ${filter === "placano" ? "badge-success" : "badge-muted"}`}>
            <CheckCircle2 className="w-3.5 h-3.5" /> Plačana ({placana.length})
          </button>
          <button onClick={() => setFilter("neplacano")} className={`badge ${filter === "neplacano" ? "badge-warning" : "badge-muted"}`}>
            <Clock className="w-3.5 h-3.5" /> Neplačana ({neplacani.length})
          </button>
          <button onClick={() => setFilter("zapadlo")} className={`badge ${filter === "zapadlo" ? "badge-danger" : "badge-muted"}`}>
            <XCircle className="w-3.5 h-3.5" /> Zapadla ({zapadli.length})
          </button>
          {delna.length > 0 && (
            <button onClick={() => setFilter("delno")} className={`badge ${filter === "delno" ? "badge-warning" : "badge-muted"}`}>
              <PieChart className="w-3.5 h-3.5" /> Delno ({delna.length})
            </button>
          )}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-navy-50 dark:bg-dc-700">
              <tr>
                <th className="table-th">Član</th>
                <th className="table-th">Namen</th>
                <th className="table-th">Sklic</th>
                <th className="table-th text-right">Znesek</th>
                <th className="table-th">Rok</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Akcija</th>
              </tr>
            </thead>
            <tbody>
              {filtriran.map((p) => (
                <tr key={p.id} className="hover:bg-navy-50 dark:hover:bg-dc-400/40 transition">
                  <td className="table-td">
                    <div className="font-semibold">{p.clani?.ime} {p.clani?.priimek}</div>
                    {p.clani && !p.clani.email && (
                      <div className="text-xs text-navy-400 dark:text-dc-300 mt-0.5">brez e-pošte</div>
                    )}
                  </td>
                  <td className="table-td">{p.namen ?? "—"}</td>
                  <td className="table-td font-mono text-sm text-navy-500 dark:text-dc-200 whitespace-nowrap">
                    {p.sklic ?? "—"}
                  </td>
                  <td className="table-td text-right font-semibold whitespace-nowrap">{formatEUR(Number(p.znesek))}</td>
                  <td className="table-td whitespace-nowrap">{formatDate(p.datum_zapadlosti ?? "")}</td>
                  <td className="table-td">
                    <StatusBadge status={p.status} />
                    {p.status === "placano" && p.datum_placila && (
                      <div className="text-xs text-navy-400 dark:text-dc-300 mt-1">{formatDate(p.datum_placila)}</div>
                    )}
                    {p.status !== "placano" && p.upn_poslan_at && (
                      <div className="flex items-center gap-1 text-xs text-navy-400 dark:text-dc-300 mt-1" title="UPN poslan po e-pošti">
                        <MailCheck className="w-3.5 h-3.5" /> poslano {formatDate(p.upn_poslan_at)}
                      </div>
                    )}
                  </td>
                  <td className="table-td text-right">
                    <div className="flex justify-end gap-1">
                      {p.status !== "placano" && (
                        <button
                          onClick={() => handleOznaciPlacano(p)}
                          disabled={oznacujem === p.id}
                          className="btn-ghost text-sm text-emerald-700 dark:text-emerald-300"
                          title="Označi kot plačano (danes)"
                        >
                          <Check className="w-4 h-4" /> {oznacujem === p.id ? "…" : "Plačano"}
                        </button>
                      )}
                      <EditPlaciloModal placilo={p} />
                      <button
                        onClick={() => setQrPlacilo(p)}
                        className="btn-ghost text-sm"
                        title="Prikaži UPN QR kodo"
                      >
                        <QrCode className="w-4 h-4" /> QR
                      </button>
                      <button
                        onClick={() => setDeletePlacilo(p)}
                        className="btn-ghost text-sm text-red-600 dark:text-red-400"
                        title="Izbriši plačilo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtriran.length === 0 && (
                <tr>
                  <td colSpan={7} className="table-td text-center text-navy-500 dark:text-dc-200 py-10">
                    Ni plačil v tem filtru.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <UpnQrModal
        open={!!qrPlacilo}
        onClose={() => setQrPlacilo(null)}
        clan={qrPlacilo?.clani ?? null}
        placilo={qrPlacilo}
        klub={klub}
        onPosljiEmail={async (id) => {
          const r = await posljiUpnEmail(id);
          if (!r.napaka) router.refresh();
          return r;
        }}
      />

      {deletePlacilo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-dc-600 rounded-2xl shadow-xl border border-gray-200 dark:border-dc-400 w-full max-w-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-500/15 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">Izbriši plačilo</h3>
                <p className="text-sm text-gray-500 dark:text-dc-200">To dejanje je nepovratljivo.</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-dc-100 mb-6">
              Ali res želite izbrisati plačilo{" "}
              <strong>{deletePlacilo.namen ?? formatEUR(Number(deletePlacilo.znesek))}</strong>
              {deletePlacilo.clani ? <> za <strong>{deletePlacilo.clani.ime} {deletePlacilo.clani.priimek}</strong></> : null}?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletePlacilo(null)}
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
                {deleting ? "Brišem…" : "Izbriši"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
