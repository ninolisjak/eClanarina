import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import PageHeader from "@/components/PageHeader";
import NastavitveForm from "@/components/NastavitveForm";

export default async function NastavitvePage() {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { data: klubRaw } = await supabase
    .from("klubi")
    .select("*")
    .eq("id", klubId)
    .maybeSingle();

  type Klub = {
    id: string; ime: string;
    email: string | null; telefon: string | null;
    naslov: string | null; posta: string | null;
    davcna_stevilka: string | null;
    iban: string | null; banka: string | null; bic: string | null;
  };

  const klub = klubRaw as Klub | null;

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
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Nastavitve"
        description="Podatki o klubu in plačilne informacije."
      />
      <NastavitveForm klub={klub} />
    </div>
  );
}
