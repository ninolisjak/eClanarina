"use client";

import { useState } from "react";
import { QrCode } from "lucide-react";
import UpnQrModal from "./UpnQrModal";

interface Props {
  placilo: { znesek: number; namen: string | null; sklic: string | null };
  clan: { ime: string; priimek: string };
  klub: { ime: string; iban: string | null; naslov: string | null; posta: string | null };
}

export default function PortalUpnButton({ placilo, clan, klub }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        title="Prikaži UPN QR kodo"
        className="p-2 rounded-lg text-navy-400 hover:text-brand-600 hover:bg-navy-100
                   dark:text-dc-200 dark:hover:text-brand-400 dark:hover:bg-dc-400 transition"
      >
        <QrCode className="w-4 h-4" />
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
