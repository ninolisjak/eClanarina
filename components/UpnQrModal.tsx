"use client";

import { useEffect, useState } from "react";
import Modal from "./Modal";
import { generirajUpnQrDataUrl, formatirajSklic } from "@/lib/upn";
import { formatirajIban } from "@/lib/iban";
import { Download, QrCode, Copy, Check, Mail, AlertTriangle, Smartphone, FileText } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  clan: { ime: string; priimek: string; email?: string | null } | null;
  placilo: {
    id?: string;
    znesek: number;
    namen: string | null;
    sklic: string | null;
    datum_zapadlosti?: string | null;
  } | null;
  klub: {
    ime: string;
    iban: string | null;
    naslov: string | null;
    posta: string | null;
  };
  /**
   * Če je podano (nadzorna plošča), modal prikaže gumb »Pošlji po e-pošti«.
   * V članskem portalu ostane nedefinirano.
   */
  onPosljiEmail?: (placiloId: string) => Promise<{ napaka?: string; email?: string }>;
}

function formatRok(iso: string | null | undefined): string {
  if (!iso) return "—";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? `${m[3]}. ${m[2]}. ${m[1]}` : iso;
}

export default function UpnQrModal({ open, onClose, clan, placilo, klub, onPosljiEmail }: Props) {
  const [qrSrc, setQrSrc] = useState<string | null>(null);
  const [napaka, setNapaka] = useState<string | null>(null);
  const [kopirano, setKopirano] = useState<string | null>(null);
  const [posiljam, setPosiljam] = useState(false);
  const [emailRezultat, setEmailRezultat] = useState<{ ok: boolean; msg: string } | null>(null);

  const upnParams = clan && placilo && klub.iban
    ? {
        imePlacnika: `${clan.ime} ${clan.priimek}`,
        imePrejemnika: klub.ime,
        ulicaPrejemnika: klub.naslov,
        krajPrejemnika: klub.posta,
        iban: klub.iban,
        znesek: Number(placilo.znesek),
        namen: placilo.namen ?? "Članarina",
        sklic: placilo.sklic,
        rokPlacila: placilo.datum_zapadlosti ?? null,
      }
    : null;

  useEffect(() => {
    if (!open || !clan || !placilo) return;
    setQrSrc(null);
    setNapaka(null);
    setEmailRezultat(null);
    setKopirano(null);

    if (!klub.iban || !klub.iban.trim()) {
      setNapaka("IBAN kluba ni nastavljen. Dodajte ga v Nastavitve → Plačilne informacije.");
      return;
    }

    generirajUpnQrDataUrl({
      imePlacnika: `${clan.ime} ${clan.priimek}`,
      imePrejemnika: klub.ime,
      ulicaPrejemnika: klub.naslov,
      krajPrejemnika: klub.posta,
      iban: klub.iban,
      znesek: Number(placilo.znesek),
      namen: placilo.namen ?? "Članarina",
      sklic: placilo.sklic,
      rokPlacila: placilo.datum_zapadlosti ?? null,
    }, 4)
      .then(setQrSrc)
      .catch((err: unknown) =>
        setNapaka(err instanceof Error ? err.message : "Napaka pri generiranju QR kode.")
      );
  }, [open, clan, placilo, klub]);

  const handleDownload = async () => {
    if (!upnParams || !clan) return;
    try {
      const velika = await generirajUpnQrDataUrl(upnParams, 8);
      const a = document.createElement("a");
      a.href = velika;
      a.download = `UPN_${clan.priimek}_${clan.ime}.png`;
      a.click();
    } catch {
      /* prenos ni uspel — QR je še vedno viden v modalu */
    }
  };

  const kopiraj = async (kljuc: string, vrednost: string) => {
    try {
      await navigator.clipboard.writeText(vrednost);
      setKopirano(kljuc);
      setTimeout(() => setKopirano((k) => (k === kljuc ? null : k)), 1500);
    } catch {
      /* clipboard ni na voljo (npr. http) */
    }
  };

  const handlePosljiEmail = async () => {
    if (!onPosljiEmail || !placilo?.id) return;
    setPosiljam(true);
    setEmailRezultat(null);
    const r = await onPosljiEmail(placilo.id);
    setPosiljam(false);
    if (r.napaka) setEmailRezultat({ ok: false, msg: r.napaka });
    else setEmailRezultat({ ok: true, msg: `Poslano na ${r.email}.` });
  };

  const clanEmail = clan?.email?.trim() ?? "";
  const lahkoPoslje = !!onPosljiEmail && !!placilo?.id && !!qrSrc;

  const vrstica = (kljuc: string, oznaka: string, vrednost: string, opts?: { mono?: boolean; kopiraj?: boolean }) => (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-navy-100/70 dark:border-dc-400/20 last:border-0">
      <div className="text-sm text-navy-500 dark:text-dc-200 shrink-0">{oznaka}</div>
      <div className="flex items-center gap-2 min-w-0">
        <div className={`text-base font-semibold text-navy-900 dark:text-dc-50 text-right truncate ${opts?.mono ? "font-mono" : ""}`}>
          {vrednost}
        </div>
        {opts?.kopiraj && (
          <button
            type="button"
            onClick={() => kopiraj(kljuc, vrednost)}
            className="p-1.5 rounded-lg text-navy-400 hover:text-brand-600 hover:bg-navy-100 dark:text-dc-200 dark:hover:bg-dc-400 transition shrink-0"
            title="Kopiraj"
            aria-label={`Kopiraj ${oznaka}`}
          >
            {kopirano === kljuc ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="UPN QR koda"
      description={clan ? `Plačilni nalog za ${clan.ime} ${clan.priimek}` : ""}
    >
      <div className="flex flex-col items-center gap-5">
        {napaka && (
          <div className="w-full flex items-start gap-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{napaka}</span>
          </div>
        )}

        {!napaka && !qrSrc && (
          <>
            <div className="w-[340px] max-w-full aspect-square rounded-xl bg-slate-100 dark:bg-dc-500 animate-pulse" />
            <div className="flex items-center gap-2 text-slate-400 dark:text-dc-200 text-sm">
              <QrCode className="w-4 h-4" /> Generiram QR kodo…
            </div>
          </>
        )}

        {qrSrc && (
          <>
            <img
              src={qrSrc}
              alt="UPN QR koda"
              className="w-[340px] max-w-full h-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white"
              style={{ imageRendering: "pixelated" }}
            />

            <div className="w-full flex items-start gap-3 rounded-xl bg-brand-50/70 dark:bg-dg-900/30 border border-brand-100 dark:border-dg-700/30 px-4 py-3 text-sm text-navy-700 dark:text-dc-100">
              <Smartphone className="w-4 h-4 shrink-0 mt-0.5 text-brand-600 dark:text-dg-400" />
              <span>
                V mobilni banki izberite <strong>Skeniraj in plačaj</strong> (UPN QR) in skenirajte kodo —
                IBAN, znesek in sklic se izpolnijo samodejno. Podatke lahko vnesete tudi ročno:
              </span>
            </div>

            <div className="w-full rounded-xl border border-navy-100 dark:border-dc-400/40 px-4 py-1">
              {vrstica("prejemnik", "Prejemnik", klub.ime)}
              {vrstica("iban", "IBAN", formatirajIban(klub.iban), { mono: true, kopiraj: true })}
              {vrstica("sklic", "Sklic", formatirajSklic(placilo?.sklic), { mono: true, kopiraj: true })}
              {vrstica("znesek", "Znesek", Number(placilo?.znesek ?? 0).toLocaleString("sl-SI", { style: "currency", currency: "EUR" }))}
              {vrstica("namen", "Namen", placilo?.namen ?? "Članarina")}
              {vrstica("rok", "Rok plačila", formatRok(placilo?.datum_zapadlosti))}
            </div>

            {emailRezultat && (
              <div
                className={`w-full rounded-xl px-4 py-3 text-sm border ${
                  emailRezultat.ok
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-300"
                    : "bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-300"
                }`}
              >
                {emailRezultat.msg}
              </div>
            )}

            <div className="w-full flex flex-col sm:flex-row gap-3">
              {placilo?.id && (
                <a
                  href={`/api/placila/${placilo.id}/polznica`}
                  className="btn-secondary flex-1"
                  title="Cela položnica za tisk (PDF)"
                >
                  <FileText className="w-5 h-5" /> Položnica (PDF)
                </a>
              )}
              <button onClick={handleDownload} className="btn-secondary flex-1">
                <Download className="w-5 h-5" /> QR (PNG)
              </button>
              {lahkoPoslje && (
                <button
                  onClick={handlePosljiEmail}
                  disabled={posiljam || !clanEmail}
                  className="btn-primary flex-1"
                  title={clanEmail ? `Pošlji na ${clanEmail}` : "Član nima e-poštnega naslova"}
                >
                  <Mail className="w-5 h-5" />
                  {posiljam ? "Pošiljam…" : "Pošlji po e-pošti"}
                </button>
              )}
            </div>
            {lahkoPoslje && !clanEmail && (
              <div className="text-sm text-navy-500 dark:text-dc-200 -mt-2">
                Član nima e-poštnega naslova — dodajte ga v seznamu članov.
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
