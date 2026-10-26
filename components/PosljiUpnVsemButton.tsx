"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, Mail, AlertTriangle, CheckCircle2 } from "lucide-react";
import { posljiUpnVsem, type PosljiVsemRezultat } from "@/app/actions/placila";

interface Props {
  /** Število odprtih plačil, katerih član ima e-pošto. */
  stevilo: number;
  /** Število odprtih plačil brez e-pošte člana. */
  brezEmaila: number;
  /** Omeji pošiljanje na eno selekcijo ("brez" = člani brez selekcije). */
  selekcijaId?: string | null;
  selekcijaIme?: string | null;
}

export default function PosljiUpnVsemButton({ stevilo, brezEmaila, selekcijaId = null, selekcijaIme = null }: Props) {
  const router = useRouter();
  const [potrdi, setPotrdi] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rezultat, setRezultat] = useState<PosljiVsemRezultat | null>(null);

  const poslji = async () => {
    setLoading(true);
    const r = await posljiUpnVsem(selekcijaId);
    setLoading(false);
    setRezultat(r);
    if (!r.napaka) router.refresh();
  };

  return (
    <>
      <button onClick={() => { setRezultat(null); setPotrdi(true); }} className="btn-primary w-full md:w-auto" disabled={stevilo === 0}>
        <Send className="w-5 h-5" />
        {selekcijaIme ? `Pošlji UPN — ${selekcijaIme}` : "Pošlji UPN vsem"} ({stevilo})
      </button>

      {potrdi && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" onClick={() => !loading && setPotrdi(false)}>
          <div className="bg-white dark:bg-dc-600 rounded-2xl shadow-xl border border-gray-200 dark:border-dc-400 w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            {!rezultat ? (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-dg-900/40 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-brand-600 dark:text-dg-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Pošlji UPN naloge po e-pošti</h3>
                    <p className="text-sm text-gray-500 dark:text-dc-200">Vsak član prejme svojo QR kodo in podatke za plačilo.</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-dc-100 mb-2">
                  Poslano bo <strong>{stevilo}</strong> sporočil za odprta plačila (neplačana, zapadla, delno plačana)
                  {selekcijaIme && <> — samo <strong>{selekcijaIme}</strong></>}.
                </p>
                {brezEmaila > 0 && (
                  <p className="text-sm text-amber-700 dark:text-amber-300 mb-2">
                    {brezEmaila} odprtih plačil ima člana brez e-pošte — ti ne bodo obveščeni.
                  </p>
                )}
                <p className="text-xs text-gray-500 dark:text-dc-300 mb-6">
                  Plačila, za katera je bil UPN poslan že danes, bodo preskočena.
                </p>
                <div className="flex gap-3">
                  <button onClick={() => setPotrdi(false)} disabled={loading} className="flex-1 btn-secondary py-2 text-sm">Prekliči</button>
                  <button onClick={poslji} disabled={loading} className="flex-1 btn-primary py-2 text-sm">
                    {loading ? "Pošiljam…" : `Pošlji (${stevilo})`}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-4">
                  {rezultat.napaka ? (
                    <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-500/15 flex items-center justify-center shrink-0">
                      <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/15 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                  )}
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {rezultat.napaka ? "Pošiljanje ni uspelo" : `Poslano ${rezultat.poslano} sporočil`}
                  </h3>
                </div>
                {rezultat.napaka && <p className="text-sm text-rose-700 dark:text-rose-300 mb-4">{rezultat.napaka}</p>}
                {!rezultat.napaka && (
                  <ul className="text-sm text-gray-600 dark:text-dc-100 space-y-1 mb-4">
                    {rezultat.zeDanes > 0 && <li>{rezultat.zeDanes} preskočenih — poslano že danes.</li>}
                    {rezultat.brezEmaila > 0 && <li>{rezultat.brezEmaila} preskočenih — član nima e-pošte.</li>}
                    {rezultat.napake.length > 0 && (
                      <li className="text-rose-700 dark:text-rose-300">
                        Napake ({rezultat.napake.length}): {rezultat.napake.slice(0, 3).join("; ")}{rezultat.napake.length > 3 ? "…" : ""}
                      </li>
                    )}
                  </ul>
                )}
                <div className="flex justify-end">
                  <button onClick={() => setPotrdi(false)} className="btn-primary py-2 text-sm">Zapri</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
