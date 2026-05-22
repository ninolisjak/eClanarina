"use client";

import { useState } from "react";
import StatusBadge from "./StatusBadge";
import UpnQrModal from "./UpnQrModal";
import { formatEUR, formatDate } from "@/lib/mockData";
import { QrCode, CheckCircle2, XCircle, Clock } from "lucide-react";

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
  const [filter, setFilter] = useState<string | null>(null);
  const [qrPlacilo, setQrPlacilo] = useState<PlaciloRow | null>(null);

  const placana   = seznam.filter(p => p.status === "placano");
  const zapadli   = seznam.filter(p => p.status === "zapadlo");
  const neplacani = seznam.filter(p => p.status === "neplacano");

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
                  <td className="table-td font-semibold">
                    {p.clani?.ime} {p.clani?.priimek}
                  </td>
                  <td className="table-td">{p.namen ?? "—"}</td>
                  <td className="table-td font-mono text-sm text-navy-500 dark:text-dc-200">
                    {p.sklic ?? "—"}
                  </td>
                  <td className="table-td text-right font-semibold">{formatEUR(Number(p.znesek))}</td>
                  <td className="table-td">{formatDate(p.datum_zapadlosti ?? "")}</td>
                  <td className="table-td"><StatusBadge status={p.status} /></td>
                  <td className="table-td text-right">
                    <button
                      onClick={() => setQrPlacilo(p)}
                      className="btn-ghost text-sm"
                      title="Prikaži UPN QR kodo"
                    >
                      <QrCode className="w-4 h-4" /> QR
                    </button>
                  </td>
                </tr>
              ))}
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
      />
    </>
  );
}
