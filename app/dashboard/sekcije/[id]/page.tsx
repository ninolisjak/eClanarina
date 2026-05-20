import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import { notFound } from "next/navigation";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import ClaniTable from "@/components/ClaniTable";
import AddClanModal from "@/components/AddClanModal";
import { ArrowLeft, UserCog, Clock } from "lucide-react";

export default async function SekcijaDatalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const klubId = await getKlubId();

  type SekcijaRow = { id: string; ime: string; trener: string | null; termin: string | null; };
  type ClanRow = {
    id: string; ime: string; priimek: string; email: string | null;
    telefon: string | null; datum_rojstva: string | null; status: string;
    datum_vpisa: string; sekcija_id: string | null; tip_clanarine_id: string | null;
    sekcije: { ime: string } | null;
    tipi_clanarin: { ime: string; cena: number } | null;
  };
  type OptionRow = { id: string; ime: string };

  const [{ data: sekcijaRaw }, { data: claniRaw }, { data: sekcijeRaw }, { data: tipiRaw }] = await Promise.all([
    supabase.from("sekcije").select("id, ime, trener, termin").eq("id", id).eq("klub_id", klubId).maybeSingle(),
    supabase
      .from("clani")
      .select("id, ime, priimek, email, telefon, datum_rojstva, status, datum_vpisa, sekcija_id, tip_clanarine_id, sekcije(ime), tipi_clanarin(ime, cena)")
      .eq("klub_id", klubId)
      .eq("sekcija_id", id)
      .order("priimek"),
    supabase.from("sekcije").select("id, ime").eq("klub_id", klubId).order("ime"),
    supabase.from("tipi_clanarin").select("id, ime").eq("klub_id", klubId).order("ime"),
  ]);

  if (!sekcijaRaw) notFound();

  const sekcija = sekcijaRaw as SekcijaRow;
  const seznam = (claniRaw ?? []) as unknown as ClanRow[];
  const sekcije = (sekcijeRaw ?? []) as unknown as OptionRow[];
  const tipi = (tipiRaw ?? []) as unknown as OptionRow[];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-4">
        <Link
          href="/dashboard/sekcije"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white text-sm font-medium transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Nazaj na sekcije
        </Link>
      </div>

      <PageHeader
        title={sekcija.ime}
        description={`${seznam.length} ${seznam.length === 1 ? "član" : "članov"}`}
        actions={<AddClanModal klubId={klubId} sekcije={sekcije} tipi={tipi} defaultSekcijaId={id} />}
      />

      <div className="flex flex-wrap gap-4 mb-6">
        {sekcija.trener && (
          <div className="flex items-center gap-2 text-base text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-xl">
            <UserCog className="w-5 h-5 text-slate-400" />
            <span>Trener: <strong>{sekcija.trener}</strong></span>
          </div>
        )}
        {sekcija.termin && (
          <div className="flex items-center gap-2 text-base text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-xl">
            <Clock className="w-5 h-5 text-slate-400" />
            <span>{sekcija.termin}</span>
          </div>
        )}
      </div>

      {seznam.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">👥</div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Ni članov v tej sekciji</h2>
          <p className="text-base text-slate-500 dark:text-slate-400 mb-6">
            Dodajte člane ali jih prenesite sem iz strani Člani.
          </p>
          <div className="flex justify-center">
            <AddClanModal klubId={klubId} sekcije={sekcije} tipi={tipi} defaultSekcijaId={id} />
          </div>
        </div>
      ) : (
        <ClaniTable seznam={seznam} sekcije={sekcije} tipi={tipi} />
      )}
    </div>
  );
}
