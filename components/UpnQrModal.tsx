"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import Modal from "./Modal";
import { generirajUpnString } from "@/lib/upn";
import { Download, QrCode } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  clan: { ime: string; priimek: string } | null;
  placilo: {
    znesek: number;
    namen: string | null;
    sklic: string | null;
  } | null;
  klub: {
    ime: string;
    iban: string | null;
    naslov: string | null;
    posta: string | null;
  };
}

export default function UpnQrModal({ open, onClose, clan, placilo, klub }: Props) {
  const [qrSrc, setQrSrc] = useState<string | null>(null);
  const [napaka, setNapaka] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !clan || !placilo) return;
    setQrSrc(null);
    setNapaka(null);

    if (!klub.iban) {
      setNapaka("IBAN kluba ni nastavljen. Dodajte ga v Nastavitve → Plačilni podatki.");
      return;
    }

    try {
      const upnString = generirajUpnString({
        imePlacnika: `${clan.ime} ${clan.priimek}`,
        imePrejemnika: klub.ime,
        ulicaPrejemnika: klub.naslov ?? "",
        krajPrejemnika: klub.posta ?? "",
        iban: klub.iban,
        znesek: Number(placilo.znesek),
        namen: placilo.namen ?? "Članarina",
        sklic: placilo.sklic ?? "",
      });

      QRCode.toDataURL(upnString, { width: 300, margin: 2 })
        .then(setQrSrc)
        .catch(() => setNapaka("Napaka pri generiranju QR kode."));
    } catch {
      setNapaka("Napaka pri generiranju UPN podatkov.");
    }
  }, [open, clan, placilo, klub]);

  const handleDownload = () => {
    if (!qrSrc || !clan) return;
    const a = document.createElement("a");
    a.href = qrSrc;
    a.download = `UPN_${clan.priimek}_${clan.ime}.png`;
    a.click();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="UPN QR koda"
      description={clan ? `Plačilni nalog za ${clan.ime} ${clan.priimek}` : ""}
    >
      <div className="flex flex-col items-center gap-5">
        {napaka && (
          <div className="w-full bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl p-4 text-base text-rose-700 dark:text-rose-300">
            {napaka}
          </div>
        )}

        {!napaka && !qrSrc && (
          <div className="w-[300px] h-[300px] rounded-xl bg-slate-100 dark:bg-dc-500 animate-pulse" />
        )}

        {qrSrc && (
          <>
            <img src={qrSrc} alt="UPN QR koda" className="rounded-xl border border-slate-200 dark:border-slate-700" width={300} height={300} />
            <div className="text-sm text-center text-slate-500 dark:text-dc-200 space-y-1">
              <div><strong>{klub.ime}</strong></div>
              <div className="font-mono">{klub.iban}</div>
              {placilo?.sklic && <div>Sklic: {placilo.sklic}</div>}
              <div className="font-semibold text-slate-800 dark:text-dc-50">
                {Number(placilo?.znesek ?? 0).toLocaleString("sl-SI", { style: "currency", currency: "EUR" })}
              </div>
            </div>
            <button onClick={handleDownload} className="btn-primary w-full">
              <Download className="w-5 h-5" /> Prenesi PNG
            </button>
          </>
        )}

        {!qrSrc && !napaka && (
          <div className="flex items-center gap-2 text-slate-400 dark:text-dc-200 text-sm">
            <QrCode className="w-4 h-4" /> Generiram QR kodo…
          </div>
        )}
      </div>
    </Modal>
  );
}
