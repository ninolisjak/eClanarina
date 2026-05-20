"use client";

import ExportButton from "./ExportButton";
import { formatDate } from "@/lib/mockData";

interface Placilo {
  id: string;
  znesek: number;
  namen: string | null;
  sklic: string | null;
  datum_placila: string | null;
  datum_zapadlosti: string | null;
  status: string;
  clani: { ime: string; priimek: string } | null;
}

const statusLabel: Record<string, string> = {
  placano: "Plačano",
  neplacano: "Neplačano",
  delno: "Delno plačano",
  zapadlo: "Zapadlo",
};

export default function PlacilaExportButton({ seznam }: { seznam: Placilo[] }) {
  return (
    <ExportButton
      data={seznam}
      filename="placila"
      sheetName="Plačila"
      title="Seznam plačil"
      columns={[
        { key: "clani",            header: "Član",             format: (_, r) => r.clani ? `${r.clani.priimek} ${r.clani.ime}` : "" },
        { key: "namen",            header: "Namen",            format: (v) => v ?? "" },
        { key: "sklic",            header: "Sklic",            format: (v) => v ?? "" },
        { key: "znesek",           header: "Znesek (€)",       format: (v) => Number(v) },
        { key: "datum_zapadlosti", header: "Datum zapadlosti", format: (v) => v ? formatDate(v) : "" },
        { key: "datum_placila",    header: "Datum plačila",    format: (v) => v ? formatDate(v) : "" },
        { key: "status",           header: "Status",           format: (v) => statusLabel[v] ?? v },
      ]}
    />
  );
}
