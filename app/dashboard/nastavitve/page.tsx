import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import PageHeader from "@/components/PageHeader";
import NastavitveForm from "@/components/NastavitveForm";
import TipiClanarinManager from "@/components/TipiClanarinManager";

export default async function NastavitvePage() {
  const supabase = await createClient();
  const klubId = await getKlubId();

  type Klub = {
    id: string; ime: string;
    email: string | null; telefon: string | null;
    naslov: string | null; posta: string | null;
    davcna_stevilka: string | null;
    iban: string | null; banka: string | null; bic: string | null;
  };

  type Tip = {
    id: string; ime: string; cena: number; obdobje: string; opis: string | null;
  };

  const [{ data: klubRaw }, { data: tipiRaw }] = await Promise.all([
    supabase.from("klubi").select("*").eq("id", klubId).maybeSingle(),
    supabase.from("tipi_clanarin").select("id, ime, cena, obdobje, opis").eq("klub_id", klubId).order("ime"),
  ]);

  const klub = klubRaw as Klub | null;
  const tipi = (tipiRaw ?? []) as unknown as Tip[];

  if (!klub) {
    return (
      <div className="max-w-4xl mx-auto">
        <PageHeader title="Nastavitve" />
        <div className="card p-12 text-center">
          <p>Kluba ni mogoče naložiti.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <PageHeader
        title="Nastavitve"
        description="Podatki o klubu, plačilne informacije in tipi članarin."
      />
      <NastavitveForm klub={klub} />
      <TipiClanarinManager klubId={klubId} tipi={tipi} />
    </div>
  );
}
