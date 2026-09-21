"use client";

import { useState } from "react";
import { QrCode } from "lucide-react";
import UpnQrModal from "./UpnQrModal";

interface Props {
  placilo: { id?: string; znesek: number; namen: string | null; sklic: string | null; datum_zapadlosti?: string | null };
  clan: { ime: string; priimek: string };
  klub: { ime: string; iban: string | null; naslov: string | null; posta: string | null };
}

export default function PortalUpnButton({ placilo, clan, klub }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        title="Prikaži UPN QR kodo za plačilo"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold
                   text-brand-700 bg-brand-50 hover:bg-brand-100
                   dark:text-dg-300 dark:bg-dg-900/40 dark:hover:bg-dg-900/60 transition whitespace-nowrap"
      >
        <QrCode className="w-4 h-4" /> Plačaj
      </button>
      <UpnQrModal
        open={open}
        onClose={() => setOpen(false)}
        clan={clan}
        placilo={placilo}
        klub={klub}
      />
    </>
  );
}
