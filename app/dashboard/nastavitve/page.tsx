export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import PageHeader from "@/components/PageHeader";
import NastavitveForm from "@/components/NastavitveForm";
import TipiClanarinManager from "@/components/TipiClanarinManager";
import OpomnikiNastavitve from "@/components/OpomnikiNastavitve";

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

  type OpomnikiNav = {
    aktiven: boolean; dni_pred: number; poslji_zapadle: boolean;
    predmet: string; besedilo: string;
  };

  const [{ data: klubRaw }, { data: tipiRaw }, { data: opomnikiRaw }] = await Promise.all([
    supabase.from("klubi").select("*").eq("id", klubId).maybeSingle(),
    supabase.from("tipi_clanarin").select("id, ime, cena, obdobje, opis").eq("klub_id", klubId).order("ime"),
    supabase.from("opomniki_nastavitve").select("aktiven, dni_pred, poslji_zapadle, predmet, besedilo").eq("klub_id", klubId).maybeSingle(),
  ]);

  const klub      = klubRaw as Klub | null;
  const tipi      = (tipiRaw ?? []) as unknown as Tip[];
  const opomniki  = opomnikiRaw as OpomnikiNav | null;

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
      <OpomnikiNastavitve klubId={klubId} nastavitve={opomniki} />
    </div>
  );
}
