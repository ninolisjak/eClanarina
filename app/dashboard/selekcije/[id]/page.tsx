import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import { zahtevaj } from "@/lib/auth/guard";
import { getCachedSelekcijeOptions, getCachedTipiOptions, getCachedTrenerji } from "@/lib/supabase/cache";
import { notFound } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import ClaniTable from "@/components/ClaniTable";
import AddClanModal from "@/components/AddClanModal";
import SelekcijaActions from "@/components/SelekcijaActions";
import { ArrowLeft, UserCog, Clock, Users, Wallet } from "lucide-react";

export default async function SelekcijaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { dovoljenja: perms } = await zahtevaj((d) => d.selekcije !== false);
  const lahkoUreja = perms.selekcije === "uredi";
  const supabase = await createClient();
  const klubId = await getKlubId();

  type SelekcijaRow = { id: string; ime: string; trener: string | null; termin: string | null; trener_id: string | null; };
  type TrenerRow = { id: string; ime: string | null; priimek: string | null };
  type ClanRow = {
    id: string; ime: string; priimek: string; email: string | null;
    telefon: string | null; datum_rojstva: string | null; status: string;
    datum_vpisa: string; selekcija_id: string | null; tip_clanarine_id: string | null;
    user_id: string | null;
    meseci_clanarine: number[] | null;
    clanarina_pavzirana: boolean | null;
    clanarina_pavza_do: string | null;
    clanarina_pavza_opomba: string | null;
    selekcije: { ime: string } | null;
    tipi_clanarin: { ime: string; cena: number } | null;
  };
  type OptionRow = { id: string; ime: string };

  const [{ data: selekcijaRaw }, { data: claniRaw }, selekcijeRaw, tipiRaw, trenerjiRaw] = await Promise.all([
    supabase.from("selekcije").select("id, ime, trener, termin, trener_id").eq("id", id).eq("klub_id", klubId).maybeSingle(),
    supabase
      .from("clani")
      .select("id, ime, priimek, email, telefon, datum_rojstva, status, datum_vpisa, selekcija_id, tip_clanarine_id, user_id, meseci_clanarine, clanarina_pavzirana, clanarina_pavza_do, clanarina_pavza_opomba, selekcije(ime), tipi_clanarin(ime, cena)")
      .eq("klub_id", klubId)
      .eq("selekcija_id", id)
      .order("priimek"),
    getCachedSelekcijeOptions(klubId),
    getCachedTipiOptions(klubId),
    getCachedTrenerji(klubId),
  ]);

  if (!selekcijaRaw) notFound();

  const selekcija = selekcijaRaw as SelekcijaRow;
  const seznam = (claniRaw ?? []) as unknown as ClanRow[];
  const selekcije = (selekcijeRaw as unknown as OptionRow[]);
  const tipi = (tipiRaw as unknown as OptionRow[]);
  const trenerji = (trenerjiRaw as unknown as TrenerRow[]).map((t) => ({
    id: t.id,
    ime: [t.ime, t.priimek].filter(Boolean).join(" ") || "Neimenovan trener",
  }));

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-4">
        <Link
          href="/dashboard/selekcije"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white text-sm font-medium transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Nazaj na selekcije
        </Link>
      </div>

      <PageHeader
        title={selekcija.ime}
        description={`${seznam.length} ${seznam.length === 1 ? "član" : "članov"}`}
        actions={
          lahkoUreja || perms.placila ? (
            <div className="flex gap-2 flex-wrap">
              {perms.placila && (
                <Link href={`/dashboard/placila?selekcija=${id}`} className="btn-secondary">
                  <Wallet className="w-5 h-5" />
                  Plačila
                </Link>
              )}
              {lahkoUreja && (
                <>
                  <SelekcijaActions
                    klubId={klubId}
                    selekcija={selekcija}
                    trenerji={trenerji}
                    variant="buttons"
                    redirectOnDelete="/dashboard/selekcije"
                  />
                  <AddClanModal klubId={klubId} selekcije={selekcije} tipi={tipi} defaultSelekcijaId={id} />
                </>
              )}
            </div>
          ) : undefined
        }
      />

      <div className="flex flex-wrap gap-4 mb-6">
        {selekcija.trener && (
          <div className="flex items-center gap-2 text-base text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-xl">
            <UserCog className="w-5 h-5 text-slate-400" />
            <span>Trener: <strong>{selekcija.trener}</strong></span>
          </div>
        )}
        {selekcija.termin && (
          <div className="flex items-center gap-2 text-base text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-xl">
            <Clock className="w-5 h-5 text-slate-400" />
            <span>{selekcija.termin}</span>
          </div>
        )}
      </div>

      {seznam.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="flex justify-center mb-4"><Users className="w-12 h-12 text-slate-300 dark:text-slate-600" /></div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Ni članov v tej selekciji</h2>
          <p className="text-base text-slate-500 dark:text-slate-400 mb-6">
            {lahkoUreja ? "Dodajte člane ali jih prenesite sem iz strani Člani." : "V tej selekciji še ni članov."}
          </p>
          {lahkoUreja && (
            <div className="flex justify-center">
              <AddClanModal klubId={klubId} selekcije={selekcije} tipi={tipi} defaultSelekcijaId={id} />
            </div>
          )}
        </div>
      ) : (
        <ClaniTable seznam={seznam} selekcije={selekcije} tipi={tipi} lahkoUreja={lahkoUreja} />
      )}
    </div>
  );
}
