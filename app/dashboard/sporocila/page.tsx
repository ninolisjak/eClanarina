import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import PageHeader from "@/components/PageHeader";
import SporociloForm from "@/components/SporociloForm";

export default async function SporocilaPage() {
  const supabase = await createClient();
  const klubId = await getKlubId();

  type Clan = {
    id: string; ime: string; priimek: string; email: string | null;
    status: string; sekcija_id: string | null;
  };
  type Sekcija = { id: string; ime: string };

  const [{ data: claniRaw }, { data: sekcijeRaw }] = await Promise.all([
    supabase
      .from("clani")
      .select("id, ime, priimek, email, status, sekcija_id")
      .eq("klub_id", klubId)
      .order("priimek"),
    supabase.from("sekcije").select("id, ime").eq("klub_id", klubId).order("ime"),
  ]);

  const clani = (claniRaw ?? []) as unknown as Clan[];
  const sekcije = (sekcijeRaw ?? []) as unknown as Sekcija[];

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Sporočila"
        description="Pošljite email vsem članom ali izbrani skupini."
      />
      <SporociloForm clani={clani} sekcije={sekcije} />
    </div>
  );
}
