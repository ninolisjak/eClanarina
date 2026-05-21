"use client";

import ExportButton from "./ExportButton";
import { formatDate } from "@/lib/mockData";

interface Clan {
  id: string;
  ime: string;
  priimek: string;
  email: string | null;
  telefon: string | null;
  datum_rojstva: string | null;
  status: string;
  datum_vpisa: string;
  selekcije: { ime: string } | null;
  tipi_clanarin: { ime: string; cena: number } | null;
}

const statusLabel: Record<string, string> = {
  aktiven: "Aktiven",
  neaktiven: "Neaktiven",
  v_mirovanju: "V mirovanju",
};

export default function ClaniExportButton({ seznam }: { seznam: Clan[] }) {
  return (
    <ExportButton
      data={seznam}
      filename="clani"
      sheetName="Člani"
      title="Seznam članov"
      columns={[
        { key: "ime",           header: "Ime" },
        { key: "priimek",       header: "Priimek" },
        { key: "email",         header: "Email",         format: (v) => v ?? "" },
        { key: "telefon",       header: "Telefon",       format: (v) => v ?? "" },
        { key: "datum_rojstva", header: "Datum rojstva", format: (v) => v ? formatDate(v) : "" },
        { key: "selekcije",     header: "Selekcija",     format: (v) => v?.ime ?? "" },
        { key: "tipi_clanarin", header: "Tip članarine", format: (v) => v?.ime ?? "" },
        { key: "tipi_clanarin", header: "Znesek (€)",    format: (v) => v?.cena ? Number(v.cena) : "" },
        { key: "status",        header: "Status",        format: (v) => statusLabel[v] ?? v },
        { key: "datum_vpisa",   header: "Datum vpisa",   format: (v) => v ? formatDate(v) : "" },
      ]}
    />
  );
}
