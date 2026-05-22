export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import { zahtevaj } from "@/lib/auth/guard";
import PageHeader from "@/components/PageHeader";
import AddPlaciloModal from "@/components/AddPlaciloModal";
import PlacilaExportButton from "@/components/PlacilaExportButton";
import PlacilaTable from "@/components/PlacilaTable";
import { formatEUR } from "@/lib/mockData";
import { QrCode, Send, CheckCircle2, XCircle, Wallet } from "lucide-react";

export default async function PlacilaPage() {
  await zahtevaj((d) => d.placila);
  const supabase = await createClient();
  const klubId = await getKlubId();

  type PlaciloRow = {
    id: string; znesek: number; namen: string | null; sklic: string | null;
    datum_placila: string | null; datum_zapadlosti: string | null; status: string;
    clani: { ime: string; priimek: string } | null;
  };
  type ClanRow = { id: string; ime: string; priimek: string; tip_clanarine_id: string | null };
  type TipRow  = { id: string; ime: string; cena: number };
  type KlubRow = { ime: string; iban: string | null; naslov: string | null; posta: string | null };

  const [{ data: placilaRaw }, { data: claniRaw }, { data: tipiRaw }, { data: klubRaw }] = await Promise.all([
    supabase
      .from("placila")
      .select("id, znesek, namen, sklic, datum_placila, datum_zapadlosti, status, clani(ime, priimek)")
      .eq("klub_id", klubId)
      .order("datum_zapadlosti", { ascending: false }),
    supabase
      .from("clani")
      .select("id, ime, priimek, tip_clanarine_id")
      .eq("klub_id", klubId)
      .order("priimek"),
    supabase
      .from("tipi_clanarin")
      .select("id, ime, cena")
      .eq("klub_id", klubId),
    supabase
      .from("klubi")
      .select("ime, iban, naslov, posta")
      .eq("id", klubId)
      .maybeSingle(),
  ]);

  const seznam = (placilaRaw ?? []) as unknown as PlaciloRow[];
  const clani  = (claniRaw  ?? []) as unknown as ClanRow[];
  const tipi   = (tipiRaw   ?? []) as unknown as TipRow[];
  const klub   = (klubRaw   ?? { ime: "", iban: null, naslov: null, posta: null }) as KlubRow;

  const placana   = seznam.filter(p => p.status === "placano");
  const zapadli   = seznam.filter(p => p.status === "zapadlo");
  const neplacani = seznam.filter(p => p.status === "neplacano");
  const skupajPrejeto = placana.reduce((s, p) => s + Number(p.znesek), 0);
  const skupajDolg    = [...zapadli, ...neplacani].reduce((s, p) => s + Number(p.znesek), 0);

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Plačila"
        description="Pregled vseh članarin – kdo je plačal, kdo še ne in komu poslati opomnik."
        actions={
          <>
            <PlacilaExportButton seznam={seznam} />
            <AddPlaciloModal klubId={klubId} clani={clani} tipi={tipi} />
          </>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="text-base text-navy-500 dark:text-dc-100">Prejeto</div>
          </div>
          <div className="text-3xl font-bold text-navy-900 dark:text-dc-50">{formatEUR(skupajPrejeto)}</div>
          <div className="text-sm text-navy-400 dark:text-dc-200 mt-1">{placana.length} plačil</div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
              <XCircle className="w-5 h-5" />
            </div>
            <div className="text-base text-navy-500 dark:text-dc-100">Za izterjavo</div>
          </div>
          <div className="text-3xl font-bold text-navy-900 dark:text-dc-50">{formatEUR(skupajDolg)}</div>
          <div className="text-sm text-navy-400 dark:text-dc-200 mt-1">
            {zapadli.length + neplacani.length} odprtih
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <Wallet className="w-5 h-5" />
            </div>
            <div className="text-base text-navy-500 dark:text-dc-100">Delež plačanih</div>
          </div>
          <div className="text-3xl font-bold text-navy-900 dark:text-dc-50">
            {seznam.length > 0 ? Math.round((placana.length / seznam.length) * 100) : 0}%
          </div>
          <div className="text-sm text-navy-400 dark:text-dc-200 mt-1">
            {placana.length} od {seznam.length}
          </div>
        </div>
      </div>

      {zapadli.length > 0 && (
        <div className="card p-6 mb-8 bg-brand-50/60 border-brand-200 dark:bg-brand-500/10 dark:border-brand-500/30">
          <div className="flex flex-col md:flex-row md:items-center gap-5">
            <div className="p-4 rounded-2xl bg-white dark:bg-dc-500 shrink-0">
              <QrCode className="w-10 h-10 text-brand-600 dark:text-brand-400" />
            </div>
            <div className="flex-1">
              <div className="text-lg font-bold text-navy-900 dark:text-dc-50">
                UPN QR kode pripravljene za pošiljanje
              </div>
              <div className="text-base text-navy-700 dark:text-dc-100 mt-1">
                Sistem je avtomatsko ustvaril QR kode za vse člane z zapadlimi obveznostmi.
              </div>
            </div>
            <a href="/dashboard/sporocila" className="btn-primary w-full md:w-auto">
              <Send className="w-5 h-5" />
              Pošlji vsem ({zapadli.length})
            </a>
          </div>
        </div>
      )}

      {seznam.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="flex justify-center mb-4"><Wallet className="w-12 h-12 text-slate-300 dark:text-slate-600" /></div>
          <h2 className="text-xl font-bold text-navy-900 dark:text-dc-50 mb-2">Še ni plačil</h2>
          <p className="text-base text-navy-500 dark:text-dc-200 mb-6">
            Kliknite "Novo plačilo" in zabeležite prvo plačilo članarine.
          </p>
          <div className="flex justify-center">
            <AddPlaciloModal klubId={klubId} clani={clani} tipi={tipi} />
          </div>
        </div>
      ) : (
        <PlacilaTable seznam={seznam} klub={klub} />
      )}
    </div>
  );
}
