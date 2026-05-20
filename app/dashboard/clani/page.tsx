import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import PageHeader from "@/components/PageHeader";
import AddClanModal from "@/components/AddClanModal";
import ClaniTable from "@/components/ClaniTable";
import { Download, Search } from "lucide-react";

export default async function ClaniPage() {
  const supabase = await createClient();
  const klubId = await getKlubId();

  type ClanRow = {
    id: string; ime: string; priimek: string; email: string | null;
    telefon: string | null; datum_rojstva: string | null; status: string;
    datum_vpisa: string; sekcija_id: string | null; tip_clanarine_id: string | null;
    sekcije: { ime: string } | null;
    tipi_clanarin: { ime: string; cena: number } | null;
  };

  type OptionRow = { id: string; ime: string };

  const [{ data: claniRaw }, { data: sekcijeRaw }, { data: tipiRaw }] = await Promise.all([
    supabase
      .from("clani")
      .select("id, ime, priimek, email, telefon, datum_rojstva, status, datum_vpisa, sekcija_id, tip_clanarine_id, sekcije(ime), tipi_clanarin(ime, cena)")
      .eq("klub_id", klubId)
      .order("priimek"),
    supabase.from("sekcije").select("id, ime").eq("klub_id", klubId).order("ime"),
    supabase.from("tipi_clanarin").select("id, ime").eq("klub_id", klubId).order("ime"),
  ]);

  const seznam = (claniRaw ?? []) as unknown as ClanRow[];
  const sekcije = (sekcijeRaw ?? []) as unknown as OptionRow[];
  const tipi = (tipiRaw ?? []) as unknown as OptionRow[];

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Člani"
        description="Vsi člani vašega kluba na enem mestu."
        actions={
          <>
            <button className="btn-secondary">
              <Download className="w-5 h-5" />
              Izvozi v Excel
            </button>
            <AddClanModal klubId={klubId} sekcije={sekcije} tipi={tipi} />
          </>
        }
      />

      <div className="card p-5 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input type="search" placeholder="Poišči člana po imenu ali emailu…" className="input pl-12" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <span className="badge badge-info">Vsi ({seznam.length})</span>
          <span className="badge badge-success">Aktivni ({seznam.filter(m => m.status === "aktiven").length})</span>
          <span className="badge badge-warning">V mirovanju ({seznam.filter(m => m.status === "v_mirovanju").length})</span>
          <span className="badge badge-muted">Neaktivni ({seznam.filter(m => m.status === "neaktiven").length})</span>
        </div>
      </div>

      {seznam.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">👥</div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Še ni članov</h2>
          <p className="text-base text-slate-500 dark:text-slate-400 mb-6">
            Kliknite "Dodaj člana" in začnite graditi evidenco vašega kluba.
          </p>
          <div className="flex justify-center">
            <AddClanModal klubId={klubId} sekcije={sekcije} tipi={tipi} />
          </div>
        </div>
      ) : (
        <ClaniTable seznam={seznam} sekcije={sekcije} tipi={tipi} />
      )}
    </div>
  );
}
