"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2, Download } from "lucide-react";
import * as XLSX from "xlsx";
import Modal from "./Modal";
import { uvozClane, type ClanImportRow } from "@/app/actions/clani";

const STATUS_MAP: Record<string, string> = {
  aktiven: "aktiven", active: "aktiven", "1": "aktiven",
  neaktiven: "neaktiven", inactive: "neaktiven", "0": "neaktiven",
  v_mirovanju: "v_mirovanju", mirovanju: "v_mirovanju", mirovanje: "v_mirovanju",
};

function parseDate(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === "number") {
    // Excel serial date
    const date = XLSX.SSF.parse_date_code(val);
    if (!date) return null;
    const mm = String(date.m).padStart(2, "0");
    const dd = String(date.d).padStart(2, "0");
    return `${date.y}-${mm}-${dd}`;
  }
  const s = String(val).trim();
  if (!s) return null;
  // Try DD. MM. YYYY or DD.MM.YYYY
  const m = s.match(/^(\d{1,2})[.\-\/\s]+(\d{1,2})[.\-\/\s]+(\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  // Try YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  return null;
}

function parseRows(sheet: XLSX.WorkSheet): ClanImportRow[] {
  const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
  return raw.map((r) => {
    const key = (names: string[]) =>
      names.map((n) => r[n]).find((v) => v !== undefined && v !== "") ?? "";

    const ime = String(key(["Ime", "ime", "First name", "FirstName"])).trim();
    const priimek = String(key(["Priimek", "priimek", "Last name", "LastName", "Surname"])).trim();
    const email = String(key(["Email", "email", "E-mail"])).trim() || null;
    const telefon = String(key(["Telefon", "telefon", "Phone", "Tel"])).trim() || null;
    const datumRaw = key(["Datum rojstva", "datum_rojstva", "Birth date", "DOB"]);
    const statusRaw = String(key(["Status", "status"])).toLowerCase().trim();

    return {
      ime,
      priimek,
      email: email && email.includes("@") ? email : null,
      telefon: telefon || null,
      datum_rojstva: parseDate(datumRaw),
      status: STATUS_MAP[statusRaw] ?? "aktiven",
    };
  }).filter((r) => r.ime || r.priimek);
}

export default function ClaniImportButton() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<ClanImportRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ uvozenih: number; napake: string[] } | null>(null);
  const [parseError, setParseError] = useState("");

  const reset = () => {
    setRows([]);
    setFileName("");
    setResult(null);
    setParseError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const close = () => {
    setOpen(false);
    reset();
    if (result && result.uvozenih > 0) router.refresh();
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError("");
    setResult(null);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target!.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: "array", cellDates: false });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const parsed = parseRows(ws);
        if (parsed.length === 0) {
          setParseError("Ni veljavnih vrstic. Preverite, da datoteka vsebuje stolpce Ime in Priimek.");
          setRows([]);
        } else {
          setRows(parsed);
        }
      } catch {
        setParseError("Napaka pri branju datoteke. Preverite, da je to veljavna Excel datoteka (.xlsx).");
        setRows([]);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleImport = async () => {
    if (rows.length === 0) return;
    setLoading(true);
    const res = await uvozClane(rows);
    setLoading(false);
    setResult(res);
  };

  const validRows = rows.filter((r) => r.ime && r.priimek);
  const previewRows = validRows.slice(0, 5);

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-secondary">
        <Upload className="w-5 h-5" />
        Uvozi Excel
      </button>

      <Modal open={open} onClose={close} title="Uvoz članov iz Excela" size="lg">
        <div className="space-y-5">

          {/* Instructions */}
          {!result && (
            <div className="rounded-xl border border-navy-100 dark:border-dc-700 p-4 bg-navy-50 dark:bg-dc-700/50 text-sm text-navy-700 dark:text-dc-100 space-y-1">
              <div className="flex items-center justify-between mb-1">
                <p className="font-semibold">Navodila za uvoz</p>
                <button
                  type="button"
                  onClick={() => {
                    const wb = XLSX.utils.book_new();
                    const ws = XLSX.utils.aoa_to_sheet([
                      ["Ime", "Priimek", "Email", "Telefon", "Datum rojstva", "Status"],
                      ["Janez", "Novak", "janez.novak@email.si", "+386 31 123 456", "15. 03. 1990", "aktiven"],
                      ["Ana", "Kovač", "ana.kovac@email.si", "+386 41 987 654", "22. 07. 1985", "aktiven"],
                      ["# Status vrednosti:", "aktiven", "neaktiven", "v_mirovanju", "", ""],
                    ]);
                    XLSX.utils.book_append_sheet(wb, ws, "Člani");
                    XLSX.writeFile(wb, "predloga_uvoz_clanov.xlsx");
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline"
                >
                  <Download className="w-3.5 h-3.5" />
                  Prenesi predlogo
                </button>
              </div>
              <p>Datoteka mora vsebovati stolpce: <strong>Ime</strong> in <strong>Priimek</strong> (obvezna).</p>
              <p>Neobvezni stolpci: <strong>Email</strong>, <strong>Telefon</strong>, <strong>Datum rojstva</strong>, <strong>Status</strong>.</p>
              <p>Status: <code className="font-mono bg-navy-100 dark:bg-dc-600 px-1 rounded">aktiven</code> · <code className="font-mono bg-navy-100 dark:bg-dc-600 px-1 rounded">neaktiven</code> · <code className="font-mono bg-navy-100 dark:bg-dc-600 px-1 rounded">v_mirovanju</code></p>
            </div>
          )}

          {/* File picker */}
          {!result && (
            <div>
              <label className="block text-base font-semibold mb-2">Excel datoteka (.xlsx)</label>
              <label className="flex items-center gap-3 cursor-pointer rounded-xl border-2 border-dashed border-navy-200 dark:border-dc-600 p-5 hover:border-blue-400 dark:hover:border-blue-500 transition">
                <FileSpreadsheet className="w-8 h-8 text-emerald-500 shrink-0" />
                <div className="min-w-0">
                  {fileName
                    ? <span className="font-medium text-navy-900 dark:text-dc-50 truncate block">{fileName}</span>
                    : <span className="text-navy-400 dark:text-dc-300">Kliknite za izbiro datoteke…</span>
                  }
                </div>
                <input ref={fileRef} type="file" accept=".xlsx,.xls" className="sr-only" onChange={onFile} />
              </label>
            </div>
          )}

          {/* Parse error */}
          {parseError && (
            <div className="flex items-start gap-3 rounded-xl p-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{parseError}</span>
            </div>
          )}

          {/* Preview */}
          {rows.length > 0 && !result && (
            <div>
              <p className="text-base font-semibold mb-2">
                Predogled — {validRows.length} {validRows.length === 1 ? "član" : validRows.length < 5 ? "člani" : "članov"}
                {rows.length > validRows.length && (
                  <span className="text-amber-600 dark:text-amber-400 font-normal text-sm ml-2">
                    ({rows.length - validRows.length} vrstic brez imena/priimka bo preskočenih)
                  </span>
                )}
              </p>
              <div className="overflow-x-auto rounded-xl border border-navy-100 dark:border-dc-700">
                <table className="w-full text-sm">
                  <thead className="bg-navy-50 dark:bg-dc-700">
                    <tr>
                      {["Ime", "Priimek", "Email", "Datum rojstva", "Status"].map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-semibold text-navy-600 dark:text-dc-200">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewRows.map((r, i) => (
                      <tr key={i} className="border-t border-navy-100 dark:border-dc-700">
                        <td className="px-3 py-2">{r.ime}</td>
                        <td className="px-3 py-2">{r.priimek}</td>
                        <td className="px-3 py-2 text-navy-500 dark:text-dc-300">{r.email ?? "—"}</td>
                        <td className="px-3 py-2 text-navy-500 dark:text-dc-300">{r.datum_rojstva ?? "—"}</td>
                        <td className="px-3 py-2">{r.status}</td>
                      </tr>
                    ))}
                    {validRows.length > 5 && (
                      <tr className="border-t border-navy-100 dark:border-dc-700">
                        <td colSpan={5} className="px-3 py-2 text-center text-navy-400 dark:text-dc-400 text-sm">
                          … in še {validRows.length - 5} vrstic
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Result */}
          {result && (
            <div className={`flex items-start gap-3 rounded-xl p-4 border ${
              result.napake.length === 0
                ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                : "bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300"
            }`}>
              {result.napake.length === 0
                ? <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                : <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              }
              <div>
                {result.uvozenih > 0 && (
                  <p className="font-semibold">Uvoženih {result.uvozenih} {result.uvozenih === 1 ? "član" : result.uvozenih < 5 ? "člani" : "članov"}.</p>
                )}
                {result.napake.map((n, i) => <p key={i}>{n}</p>)}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button type="button" onClick={close} className="btn-secondary">
              {result ? "Zapri" : "Prekliči"}
            </button>
            {!result && (
              <button
                type="button"
                onClick={handleImport}
                disabled={validRows.length === 0 || loading}
                className="btn-primary"
              >
                <Upload className="w-5 h-5" />
                {loading ? "Uvažam…" : `Uvozi ${validRows.length > 0 ? validRows.length + " članov" : ""}`}
              </button>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}
