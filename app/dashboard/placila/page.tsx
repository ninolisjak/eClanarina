import { getKlubId } from "@/lib/supabase/queries";
import { zahtevaj } from "@/lib/auth/guard";
import { getCachedPlacila, getCachedClaniForPlacila, getCachedTipiForPlacila, getCachedKlubInfo, getCachedSelekcijeOptions } from "@/lib/supabase/cache";
import PageHeader from "@/components/PageHeader";
import AddPlaciloModal from "@/components/AddPlaciloModal";
import BulkPlacilaModal from "@/components/BulkPlacilaModal";
import PosljiUpnVsemButton from "@/components/PosljiUpnVsemButton";
import PlacilaExportButton from "@/components/PlacilaExportButton";
import PlacilaTable from "@/components/PlacilaTable";
import { formatEUR } from "@/lib/mockData";
import Link from "next/link";
import { QrCode, CheckCircle2, XCircle, Wallet, AlertTriangle, FileUp, Users } from "lucide-react";

/** "za 1 člana / 3 člane / 5 članov" */
function zaClanov(n: number): string {
  const r = n % 100;
  if (r === 1 || r === 2) return "člana";
  if (r === 3 || r === 4) return "člane";
  return "članov";
}

/** Vrednost ?selekcija= za člane brez selekcije. */
const BREZ = "brez";

export default async function PlacilaPage({ searchParams }: { searchParams: { selekcija?: string } }) {
  await zahtevaj((d) => d.placila);
  const klubId = await getKlubId();

  type PlaciloRow = {
    id: string; znesek: number; namen: string | null; sklic: string | null;
    datum_placila: string | null; datum_zapadlosti: string | null; status: string;
    upn_poslan_at: string | null;
    clani: { ime: string; priimek: string; email: string | null; selekcija_id: string | null } | null;
  };
  type ClanRow = { id: string; ime: string; priimek: string; status: string; tip_clanarine_id: string | null; selekcija_id: string | null };
  type SelekcijaRow = { id: string; ime: string };
  type TipRow  = { id: string; ime: string; cena: number };
  type KlubRow = { ime: string; iban: string | null; naslov: string | null; posta: string | null };

  const [placilaRaw, claniRaw, tipiRaw, klubRaw, selekcijeRaw] = await Promise.all([
    getCachedPlacila(klubId),
    getCachedClaniForPlacila(klubId),
    getCachedTipiForPlacila(klubId),
    getCachedKlubInfo(klubId),
    getCachedSelekcijeOptions(klubId),
  ]);

  const vsaPlacila = (placilaRaw ?? []) as unknown as PlaciloRow[];
  const vsiClani   = (claniRaw  ?? []) as unknown as ClanRow[];
  const selekcije  = (selekcijeRaw ?? []) as unknown as SelekcijaRow[];

  // Izbrana selekcija iz URL-ja — neznan ID pomeni "vse", da stara povezava ne pokaže prazne strani.
  const imaBrezSelekcije = vsiClani.some((c) => !c.selekcija_id);
  const izbrana = searchParams.selekcija === BREZ
    ? { id: BREZ, ime: "Brez selekcije" }
    : selekcije.find((s) => s.id === searchParams.selekcija) ?? null;
  const vIzboru = (selekcijaId: string | null | undefined) =>
    !izbrana || (izbrana.id === BREZ ? !selekcijaId : selekcijaId === izbrana.id);

  // Vse spodaj (KPI-ji, tabela, izvoz, množično ustvarjanje in pošiljanje) velja samo za izbrano selekcijo.
  const seznam = vsaPlacila.filter((p) => vIzboru(p.clani?.selekcija_id));
  const clani  = vsiClani.filter((c) => vIzboru(c.selekcija_id));
  const steviloPlacil = (selekcijaId: string | null) =>
    vsaPlacila.filter((p) => p.clani && (selekcijaId ? p.clani.selekcija_id === selekcijaId : !p.clani.selekcija_id)).length;
  const tipi   = (tipiRaw   ?? []) as unknown as TipRow[];
  const klub   = (klubRaw   ?? { ime: "", iban: null, naslov: null, posta: null }) as KlubRow;
  const hasIban = !!(klub.iban && klub.iban.trim());

  const placana   = seznam.filter(p => p.status === "placano");
  const zapadli   = seznam.filter(p => p.status === "zapadlo");
  const neplacani = seznam.filter(p => p.status === "neplacano");
  const odprta    = seznam.filter(p => p.status !== "placano");
  const skupajPrejeto = placana.reduce((s, p) => s + Number(p.znesek), 0);
  const skupajDolg    = [...zapadli, ...neplacani].reduce((s, p) => s + Number(p.znesek), 0);

  const odprtaZEmailom  = odprta.filter(p => p.clani?.email && p.clani.email.includes("@"));
  const odprtaBrezEmaila = odprta.length - odprtaZEmailom.length;

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Plačila"
        description="Pregled vseh članarin – kdo je plačal, kdo še ne in komu poslati UPN nalog."
        actions={
          <>
            <Link href="/dashboard/placila/izpiski" className="btn-secondary">
              <FileUp className="w-5 h-5" />
              Bančni izpiski
            </Link>
            <PlacilaExportButton seznam={seznam} />
            <BulkPlacilaModal clani={clani} tipi={tipi} hasIban={hasIban} selekcijaId={izbrana?.id} selekcijaIme={izbrana?.ime} />
            <AddPlaciloModal klubId={klubId} clani={clani} tipi={tipi} hasIban={hasIban} />
          </>
        }
      />

      {selekcije.length > 0 && (
        <div className="card p-4 mb-6">
          <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-navy-700 dark:text-dc-100">
            <Users className="w-4 h-4" /> Selekcija
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/dashboard/placila" className={`badge ${!izbrana ? "badge-info" : "badge-muted"}`}>
              Vse ({vsaPlacila.length})
            </Link>
            {selekcije.map((s) => (
              <Link
                key={s.id}
                href={`/dashboard/placila?selekcija=${s.id}`}
                className={`badge ${izbrana?.id === s.id ? "badge-info" : "badge-muted"}`}
              >
                {s.ime} ({steviloPlacil(s.id)})
              </Link>
            ))}
            {imaBrezSelekcije && (
              <Link
                href={`/dashboard/placila?selekcija=${BREZ}`}
                className={`badge ${izbrana?.id === BREZ ? "badge-info" : "badge-muted"}`}
              >
                Brez selekcije ({steviloPlacil(null)})
              </Link>
            )}
          </div>
          {izbrana && (
            <p className="text-sm text-navy-500 dark:text-dc-200 mt-3">
              Prikazana so samo plačila za <strong>{izbrana.ime}</strong>. Ustvarjanje članarin, pošiljanje UPN in izvoz
              veljajo samo za to skupino.
            </p>
          )}
        </div>
      )}

      {!hasIban && (
        <div className="card p-5 mb-8 border-amber-200 bg-amber-50/70 dark:bg-amber-500/10 dark:border-amber-500/30">
          <div className="flex items-start gap-3 text-amber-800 dark:text-amber-300">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-base">
              <strong>IBAN kluba ni nastavljen.</strong> Brez njega ni mogoče ustvariti UPN QR kod, ki jih člani skenirajo v mobilni banki.{" "}
              <a href="/dashboard/nastavitve" className="font-semibold underline hover:no-underline">Dodajte ga v Nastavitvah →</a>
            </div>
          </div>
        </div>
      )}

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

      {odprta.length > 0 && hasIban && (
        <div className="card p-6 mb-8 bg-brand-50/60 border-brand-200 dark:bg-brand-500/10 dark:border-brand-500/30">
          <div className="flex flex-col md:flex-row md:items-center gap-5">
            <div className="p-4 rounded-2xl bg-white dark:bg-dc-500 shrink-0">
              <QrCode className="w-10 h-10 text-brand-600 dark:text-brand-400" />
            </div>
            <div className="flex-1">
              <div className="text-lg font-bold text-navy-900 dark:text-dc-50">
                UPN QR kode so pripravljene za pošiljanje
              </div>
              <div className="text-base text-navy-700 dark:text-dc-100 mt-1">
                {odprta.length} odprtih plačil. Vsak član prejme e-pošto s svojo QR kodo in podatki za plačilo.
                {odprtaBrezEmaila > 0 && <> {odprtaBrezEmaila} članov nima e-pošte — njim QR kodo prenesite ročno.</>}
              </div>
            </div>
            <PosljiUpnVsemButton
              stevilo={odprtaZEmailom.length}
              brezEmaila={odprtaBrezEmaila}
              selekcijaId={izbrana?.id}
              selekcijaIme={izbrana?.ime}
            />
          </div>
        </div>
      )}

      {seznam.length === 0 && izbrana ? (
        <div className="card p-12 text-center">
          <div className="flex justify-center mb-4"><Wallet className="w-12 h-12 text-slate-300 dark:text-slate-600" /></div>
          <h2 className="text-xl font-bold text-navy-900 dark:text-dc-50 mb-2">Za {izbrana.ime} še ni plačil</h2>
          <p className="text-base text-navy-500 dark:text-dc-200 mb-6">
            {clani.length > 0
              ? `Ustvarite članarine za ${clani.length} ${zaClanov(clani.length)} te skupine.`
              : "V tej skupini še ni članov."}
          </p>
          {clani.length > 0 && (
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <BulkPlacilaModal clani={clani} tipi={tipi} hasIban={hasIban} selekcijaId={izbrana.id} selekcijaIme={izbrana.ime} />
              <AddPlaciloModal klubId={klubId} clani={clani} tipi={tipi} hasIban={hasIban} />
            </div>
          )}
        </div>
      ) : seznam.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="flex justify-center mb-4"><Wallet className="w-12 h-12 text-slate-300 dark:text-slate-600" /></div>
          <h2 className="text-xl font-bold text-navy-900 dark:text-dc-50 mb-2">Še ni plačil</h2>
          <p className="text-base text-navy-500 dark:text-dc-200 mb-2">
            Plačila vam omogočajo sledenje članarinam in generiranje UPN QR kod za vsak račun.
          </p>
          <p className="text-sm text-navy-400 dark:text-dc-300 mb-6">
            Ustvarite plačilo za enega člana ali članarine za vse člane naenkrat, nato jih pošljite po e-pošti z enim klikom.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <BulkPlacilaModal clani={clani} tipi={tipi} hasIban={hasIban} />
            <AddPlaciloModal klubId={klubId} clani={clani} tipi={tipi} hasIban={hasIban} />
          </div>
        </div>
      ) : (
        <PlacilaTable seznam={seznam} klub={klub} />
      )}
    </div>
  );
}
