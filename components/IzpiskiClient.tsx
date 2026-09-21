"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { uvoziIzpisek, potrdiTransakcije, poveziTransakcijo, prezriTransakcijo } from "@/app/actions/izpiski";
import { formatEUR, formatDate } from "@/lib/mockData";
import {
  Upload, CheckCircle2, AlertTriangle, EyeOff, Eye, Link2, HelpCircle, Check, FileUp,
} from "lucide-react";

interface Transakcija {
  id: string;
  datum: string;
  znesek: number;
  sklic: string | null;
  placnik: string | null;
  opis: string | null;
  status: string;
  placilo_id: string | null;
  izpisek_ime: string | null;
}

interface OdprtoPlacilo {
  id: string;
  znesek: number;
  sklic: string | null;
  namen: string | null;
  clani: { ime: string; priimek: string } | null;
}

interface Props {
  transakcije: Transakcija[];
  odprtaPlacila: OdprtoPlacilo[];
}

type Filter = "za_pregled" | "ujeto" | "prezrto";

export default function IzpiskiClient({ transakcije, odprtaPlacila }: Props) {
  const router = useRouter();
  const vhod = useRef<HTMLInputElement>(null);
  const [nalagam, setNalagam] = useState(false);
  const [sporocilo, setSporocilo] = useState<{ ok: boolean; besedilo: string } | null>(null);
  const [izbrani, setIzbrani] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<Filter>("za_pregled");
  const [delam, setDelam] = useState(false);

  const placilaPoId = useMemo(
    () => new Map(odprtaPlacila.map((p) => [p.id, p])),
    [odprtaPlacila],
  );

  const zaPregled = transakcije.filter((t) => t.status === "nepojasnjeno");
  const ujeta = transakcije.filter((t) => t.status === "ujeto");
  const prezrta = transakcije.filter((t) => t.status === "prezrto");

  const prikazani =
    filter === "ujeto" ? ujeta : filter === "prezrto" ? prezrta : zaPregled;

  const predlagani = zaPregled.filter((t) => t.placilo_id);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNalagam(true);
    setSporocilo(null);

    try {
      const vsebina = await file.text();
      const r = await uvoziIzpisek(vsebina, file.name);
      if (r.napaka) {
        setSporocilo({ ok: false, besedilo: r.napaka });
      } else {
        const deli = [
          `Prebranih ${r.prebrano} prilivov.`,
          r.novih === 0
            ? "Vsi so bili uvoženi že prej — nič novega."
            : `Novih ${r.novih}, od tega ${r.ujetih} samodejno povezanih s plačilom.`,
        ];
        if (r.opozorilo) deli.push(r.opozorilo);
        setSporocilo({ ok: true, besedilo: deli.join(" ") });
        setFilter("za_pregled");
        router.refresh();
      }
    } catch {
      setSporocilo({ ok: false, besedilo: "Datoteke ni bilo mogoče prebrati." });
    } finally {
      setNalagam(false);
      if (vhod.current) vhod.current.value = "";
    }
  };

  const preklopi = (id: string) => {
    setIzbrani((prej) => {
      const nov = new Set(prej);
      if (nov.has(id)) nov.delete(id);
      else nov.add(id);
      return nov;
    });
  };

  const izberiVsePredlagane = () => {
    setIzbrani((prej) =>
      prej.size === predlagani.length ? new Set() : new Set(predlagani.map((t) => t.id)),
    );
  };

  const potrdi = async () => {
    if (izbrani.size === 0) return;
    setDelam(true);
    const r = await potrdiTransakcije(Array.from(izbrani));
    setDelam(false);
    if (r.napaka) setSporocilo({ ok: false, besedilo: r.napaka });
    else {
      setSporocilo({ ok: true, besedilo: `Označenih kot plačano: ${r.potrjeno}.` });
      setIzbrani(new Set());
      router.refresh();
    }
  };

  const povezi = async (transakcijaId: string, placiloId: string) => {
    setDelam(true);
    await poveziTransakcijo(transakcijaId, placiloId);
    setDelam(false);
    router.refresh();
  };

  const prezri = async (t: Transakcija) => {
    setDelam(true);
    await prezriTransakcijo(t.id, t.status !== "prezrto");
    setDelam(false);
    router.refresh();
  };

  return (
    <>
      {/* Nalaganje */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center gap-5">
          <div className="p-4 rounded-2xl bg-brand-50 text-brand-600 dark:bg-dg-900/40 dark:text-dg-400 shrink-0">
            <FileUp className="w-8 h-8" />
          </div>
          <div className="flex-1">
            <div className="text-lg font-bold text-navy-900 dark:text-dc-50">Naloži bančni izpisek</div>
            <div className="text-base text-navy-600 dark:text-dc-100 mt-1">
              V spletni banki izberite izvoz prometa v obliki <strong>camt.053</strong> (XML) in datoteko naložite sem.
              Sistem prebere prilive in jih po sklicu poveže z odprtimi plačili.
            </div>
          </div>
          <div>
            <input
              ref={vhod}
              type="file"
              accept=".xml,text/xml,application/xml"
              onChange={handleFile}
              className="hidden"
              id="izpisek-vhod"
            />
            <label htmlFor="izpisek-vhod" className="btn-primary cursor-pointer whitespace-nowrap">
              <Upload className="w-5 h-5" />
              {nalagam ? "Berem…" : "Izberi datoteko"}
            </label>
          </div>
        </div>

        {sporocilo && (
          <div
            className={`mt-5 rounded-xl px-4 py-3 text-base border ${
              sporocilo.ok
                ? "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-300"
                : "bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-300"
            }`}
          >
            {sporocilo.besedilo}
          </div>
        )}
      </div>

      {transakcije.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="flex justify-center mb-4">
            <HelpCircle className="w-12 h-12 text-slate-300 dark:text-slate-600" />
          </div>
          <h2 className="text-xl font-bold text-navy-900 dark:text-dc-50 mb-2">Še ni uvoženih izpiskov</h2>
          <p className="text-base text-navy-500 dark:text-dc-200 max-w-lg mx-auto">
            Ko naložite prvi izpisek, bodo tu prikazani vsi prilivi na klubski račun.
            Tiste s pravilnim sklicem bo sistem sam povezal s članom — vi jih samo potrdite.
          </p>
        </div>
      ) : (
        <>
          {/* Filtri + potrditev */}
          <div className="card p-5 mb-6">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setFilter("za_pregled")}
                className={`badge ${filter === "za_pregled" ? "badge-warning" : "badge-muted"}`}
              >
                <AlertTriangle className="w-3.5 h-3.5" /> Za pregled ({zaPregled.length})
              </button>
              <button
                onClick={() => setFilter("ujeto")}
                className={`badge ${filter === "ujeto" ? "badge-success" : "badge-muted"}`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Obdelano ({ujeta.length})
              </button>
              <button
                onClick={() => setFilter("prezrto")}
                className={`badge ${filter === "prezrto" ? "badge-info" : "badge-muted"}`}
              >
                <EyeOff className="w-3.5 h-3.5" /> Prezrto ({prezrta.length})
              </button>

              {filter === "za_pregled" && predlagani.length > 0 && (
                <div className="ml-auto flex items-center gap-3">
                  <button onClick={izberiVsePredlagane} className="btn-ghost text-sm">
                    {izbrani.size === predlagani.length ? "Odznači vse" : `Označi vse predlagane (${predlagani.length})`}
                  </button>
                  <button onClick={potrdi} disabled={izbrani.size === 0 || delam} className="btn-primary">
                    <Check className="w-5 h-5" />
                    {delam ? "Shranjujem…" : `Potrdi kot plačano (${izbrani.size})`}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Tabela */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-navy-50 dark:bg-dc-700">
                  <tr>
                    <th className="table-th w-10"></th>
                    <th className="table-th">Datum</th>
                    <th className="table-th text-right">Znesek</th>
                    <th className="table-th">Sklic</th>
                    <th className="table-th">Plačnik</th>
                    <th className="table-th">Ujemanje</th>
                    <th className="table-th text-right">Akcija</th>
                  </tr>
                </thead>
                <tbody>
                  {prikazani.map((t) => {
                    const placilo = t.placilo_id ? placilaPoId.get(t.placilo_id) : undefined;
                    const razlika = placilo ? Number(t.znesek) - Number(placilo.znesek) : 0;
                    const jeZaPregled = t.status === "nepojasnjeno";

                    return (
                      <tr key={t.id} className="hover:bg-navy-50 dark:hover:bg-dc-400/40 transition">
                        <td className="table-td">
                          {jeZaPregled && t.placilo_id && (
                            <input
                              type="checkbox"
                              className="w-4 h-4 accent-brand-500"
                              checked={izbrani.has(t.id)}
                              onChange={() => preklopi(t.id)}
                              aria-label="Izberi transakcijo"
                            />
                          )}
                        </td>
                        <td className="table-td whitespace-nowrap">{formatDate(t.datum)}</td>
                        <td className="table-td text-right font-semibold whitespace-nowrap">
                          {formatEUR(Number(t.znesek))}
                        </td>
                        <td className="table-td font-mono text-sm text-navy-500 dark:text-dc-200">
                          {t.sklic ?? "—"}
                        </td>
                        <td className="table-td">
                          <div className="truncate max-w-[180px]">{t.placnik ?? "—"}</div>
                          {t.opis && (
                            <div className="text-xs text-navy-400 dark:text-dc-300 truncate max-w-[180px]">{t.opis}</div>
                          )}
                        </td>
                        <td className="table-td">
                          {placilo ? (
                            <div>
                              <div className="font-medium text-navy-900 dark:text-dc-50">
                                {placilo.clani ? `${placilo.clani.ime} ${placilo.clani.priimek}` : "—"}
                              </div>
                              <div className="text-xs text-navy-500 dark:text-dc-300">
                                {placilo.namen ?? "Članarina"} · {formatEUR(Number(placilo.znesek))}
                              </div>
                              {Math.abs(razlika) > 0.004 && (
                                <div
                                  className={`text-xs mt-0.5 font-medium ${
                                    razlika < 0
                                      ? "text-amber-700 dark:text-amber-300"
                                      : "text-sky-700 dark:text-sky-300"
                                  }`}
                                >
                                  {razlika < 0
                                    ? `Premalo za ${formatEUR(Math.abs(razlika))} — označi se kot delno plačano`
                                    : `Preveč za ${formatEUR(razlika)}`}
                                </div>
                              )}
                            </div>
                          ) : jeZaPregled ? (
                            <select
                              className="input py-2 text-sm"
                              value=""
                              onChange={(e) => e.target.value && povezi(t.id, e.target.value)}
                              disabled={delam}
                            >
                              <option value="">— ročno poveži s plačilom —</option>
                              {odprtaPlacila.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.clani ? `${p.clani.priimek} ${p.clani.ime}` : "?"} · {formatEUR(Number(p.znesek))}
                                  {p.sklic ? ` · ${p.sklic}` : ""}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <span className="text-navy-400 dark:text-dc-300">—</span>
                          )}
                        </td>
                        <td className="table-td text-right">
                          <div className="flex justify-end gap-1">
                            {t.placilo_id && jeZaPregled && (
                              <button
                                onClick={() => povezi(t.id, "")}
                                className="btn-ghost text-sm"
                                title="Odstrani povezavo"
                                disabled={delam}
                              >
                                <Link2 className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => prezri(t)}
                              className="btn-ghost text-sm"
                              title={t.status === "prezrto" ? "Vrni med nepojasnjene" : "Prezri (ni članarina)"}
                              disabled={delam}
                            >
                              {t.status === "prezrto" ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {prikazani.length === 0 && (
                    <tr>
                      <td colSpan={7} className="table-td text-center text-navy-500 dark:text-dc-200 py-10">
                        {filter === "za_pregled"
                          ? "Vsi prilivi so obdelani."
                          : filter === "ujeto"
                            ? "Še ni potrjenih prilivov."
                            : "Ni prezrtih prilivov."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  );
}
