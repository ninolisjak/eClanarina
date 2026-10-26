import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import { zahtevaj } from "@/lib/auth/guard";
import { getCachedKlub, getCachedTipiClanarin } from "@/lib/supabase/cache";
import PageHeader from "@/components/PageHeader";
import NastavitveForm from "@/components/NastavitveForm";
import TipiClanarinManager from "@/components/TipiClanarinManager";
import OpomnikiNastavitve from "@/components/OpomnikiNastavitve";
import OsebjeManager from "@/components/OsebjeManager";

export default async function NastavitvePage() {
  await zahtevaj((d) => d.nastavitve);
  const supabase = await createClient();
  const klubId = await getKlubId();
  const { data: { user } } = await supabase.auth.getUser();

  type Klub = {
    id: string; ime: string;
    email: string | null; telefon: string | null;
    naslov: string | null; posta: string | null;
    davcna_stevilka: string | null;
    ddv_zavezanec?: boolean | null;
    iban: string | null; banka: string | null; bic: string | null;
    barva_primary: string | null; barva_secondary: string | null;
  };

  type Tip = {
    id: string; ime: string; cena: number; obdobje: string; opis: string | null;
    samodejno: boolean; dan_v_mesecu: number; mesec_v_letu: number;
    rok_dni: number; poslji_email: boolean; meseci: number[] | null;
  };

  type OpomnikiNav = {
    aktiven: boolean; dni_pred: number; poslji_zapadle: boolean;
    predmet: string; besedilo: string;
  };

  type Oseba = { id: string; ime: string | null; priimek: string | null; vloga: string };

  const [klubRaw, tipiRaw, { data: opomnikiRaw }, { data: osebjeRaw }] = await Promise.all([
    getCachedKlub(klubId),
    getCachedTipiClanarin(klubId),
    supabase.from("opomniki_nastavitve").select("aktiven, dni_pred, poslji_zapadle, predmet, besedilo").eq("klub_id", klubId).maybeSingle(),
    supabase.from("profili").select("id, ime, priimek, vloga").eq("klub_id", klubId).order("vloga"),
  ]);

  const klub      = klubRaw as Klub | null;
  const tipi      = (tipiRaw ?? []) as unknown as Tip[];
  const opomniki  = opomnikiRaw as OpomnikiNav | null;
  const osebje    = (osebjeRaw ?? []) as unknown as Oseba[];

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
      <OsebjeManager osebje={osebje} trenutniId={user?.id ?? ""} />
      <TipiClanarinManager klubId={klubId} tipi={tipi} />
      <OpomnikiNastavitve klubId={klubId} nastavitve={opomniki} />
    </div>
  );
}
