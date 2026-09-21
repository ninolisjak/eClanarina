"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileSpreadsheet, FileText, ChevronDown } from "lucide-react";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export interface Column<T> {
  key: string;
  header: string;
  format?: (value: any, row: T) => string | number;
}

interface Props<T> {
  data: T[];
  columns: Column<T>[];
  filename: string;
  sheetName?: string;
  /** Document title for PDF (e.g. "Seznam članov"). */
  title?: string;
}

function cellValue<T extends Record<string, any>>(row: T, col: Column<T>): string | number {
  const raw = row[col.key];
  return col.format ? col.format(raw, row) : (raw ?? "");
}

export default function ExportButton<T extends Record<string, any>>({
  data,
  columns,
  filename,
  sheetName = "Podatki",
  title,
}: Props<T>) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const exportExcel = () => {
    setOpen(false);
    if (data.length === 0) {
      alert("Ni podatkov za izvoz.");
      return;
    }
    const rows = data.map((row) => {
      const out: Record<string, string | number> = {};
      for (const col of columns) out[col.header] = cellValue(row, col);
      return out;
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    ws["!cols"] = columns.map((c) => ({ wch: Math.max(c.header.length + 2, 18) }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    const date = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `${filename}-${date}.xlsx`);
  };

  const exportPdf = async () => {
    setOpen(false);
    if (data.length === 0) {
      alert("Ni podatkov za izvoz.");
      return;
    }
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

    // Privzete pisave v jsPDF nimajo znakov Č in č — brez tega bi se v izvozu
    // izgubila ("Članarina" → "lanarina"). Pisavo naložimo šele ob izvozu,
    // da ne obremenjuje začetnega nalaganja strani.
    let pisava = "helvetica";
    try {
      const { ROBOTO_REGULAR_BASE64 } = await import("@/lib/fonts/roboto");
      doc.addFileToVFS("Roboto-Regular.ttf", ROBOTO_REGULAR_BASE64);
      doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
      doc.setFont("Roboto", "normal");
      pisava = "Roboto";
    } catch {
      /* če pisave ni mogoče naložiti, izvozimo s privzeto */
    }

    const docTitle = title ?? sheetName;
    const today = new Date().toLocaleDateString("sl-SI", { day: "2-digit", month: "2-digit", year: "numeric" });

    doc.setFontSize(16);
    doc.text(docTitle, 14, 16);
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(`Datum izvoza: ${today}`, 14, 22);
    doc.setTextColor(0);

    autoTable(doc, {
      startY: 28,
      head: [columns.map((c) => c.header)],
      body: data.map((row) => columns.map((c) => String(cellValue(row, c)))),
      styles: { fontSize: 9, cellPadding: 2, font: pisava },
      headStyles: { fillColor: [37, 99, 235], textColor: 255, font: pisava },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      didDrawPage: (d) => {
        const pageCount = doc.getNumberOfPages();
        const pageSize = doc.internal.pageSize;
        const pageHeight = pageSize.height ?? pageSize.getHeight();
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(
          `Generirano z Klubis · stran ${d.pageNumber} / ${pageCount}`,
          14,
          pageHeight - 8
        );
        doc.setTextColor(0);
      },
    });

    const date = new Date().toISOString().slice(0, 10);
    doc.save(`${filename}-${date}.pdf`);
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="btn-secondary"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Download className="w-5 h-5" />
        Izvozi
        <ChevronDown className="w-4 h-4" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-56 z-20
                     bg-white dark:bg-dc-700
                     border border-navy-100 dark:border-dc-900
                     rounded-xl shadow-lg overflow-hidden"
        >
          <button
            type="button"
            role="menuitem"
            onClick={exportExcel}
            className="w-full flex items-center gap-3 px-4 py-3 text-left
                       hover:bg-navy-50 dark:hover:bg-dc-500 transition"
          >
            <FileSpreadsheet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <div className="font-semibold text-navy-900 dark:text-dc-50">Excel</div>
              <div className="text-xs text-navy-500 dark:text-dc-200">.xlsx datoteka</div>
            </div>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={exportPdf}
            className="w-full flex items-center gap-3 px-4 py-3 text-left
                       hover:bg-navy-50 dark:hover:bg-dc-500 transition
                       border-t border-navy-100 dark:border-dc-900"
          >
            <FileText className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            <div>
              <div className="font-semibold text-navy-900 dark:text-dc-50">PDF</div>
              <div className="text-xs text-navy-500 dark:text-dc-200">Za tiskanje</div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
