"use client";

import { Download } from "lucide-react";
import * as XLSX from "xlsx";

interface Props<T> {
  data: T[];
  columns: { key: string; header: string; format?: (v: any, row: T) => string | number }[];
  filename: string;
  sheetName?: string;
  label?: string;
  variant?: "primary" | "secondary";
}

export default function ExcelExportButton<T extends Record<string, any>>({
  data,
  columns,
  filename,
  sheetName = "Podatki",
  label = "Izvozi v Excel",
  variant = "secondary",
}: Props<T>) {
  const onClick = () => {
    if (data.length === 0) {
      alert("Ni podatkov za izvoz.");
      return;
    }

    const rows = data.map((row) => {
      const out: Record<string, string | number> = {};
      for (const col of columns) {
        const raw = row[col.key];
        out[col.header] = col.format ? col.format(raw, row) : (raw ?? "");
      }
      return out;
    });

    const ws = XLSX.utils.json_to_sheet(rows);
    ws["!cols"] = columns.map((c) => ({ wch: Math.max(c.header.length + 2, 18) }));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    const date = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `${filename}-${date}.xlsx`);
  };

  return (
    <button onClick={onClick} className={variant === "primary" ? "btn-primary" : "btn-secondary"}>
      <Download className="w-5 h-5" />
      {label}
    </button>
  );
}
