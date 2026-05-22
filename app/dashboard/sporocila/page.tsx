export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import { zahtevaj } from "@/lib/auth/guard";
import PageHeader from "@/components/PageHeader";
import SporociloForm from "@/components/SporociloForm";

export default async function SporocilaPage() {
  await zahtevaj((d) => d.sporocila);
  const supabase = await createClient();
  const klubId = await getKlubId();

  type Clan = {
    id: string; ime: string; priimek: string; email: string | null;
    status: string; selekcija_id: string | null;
  };
  type Selekcija = { id: string; ime: string };

  const [{ data: claniRaw }, { data: selekcijeRaw }] = await Promise.all([
    supabase
      .from("clani")
      .select("id, ime, priimek, email, status, selekcija_id")
      .eq("klub_id", klubId)
      .order("priimek"),
    supabase.from("selekcije").select("id, ime").eq("klub_id", klubId).order("ime"),
  ]);

  const clani = (claniRaw ?? []) as unknown as Clan[];
  const selekcije = (selekcijeRaw ?? []) as unknown as Selekcija[];

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="Sporočila"
        description="Pošljite email vsem članom ali izbrani skupini."
      />
      <SporociloForm clani={clani} selekcije={selekcije} />
    </div>
  );
}
