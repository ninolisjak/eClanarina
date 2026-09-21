export const dynamic = "force-dynamic";

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import { zahtevaj } from "@/lib/auth/guard";
import PageHeader from "@/components/PageHeader";
import IzpiskiClient from "@/components/IzpiskiClient";
import { ArrowLeft } from "lucide-react";

export default async function IzpiskiPage() {
  await zahtevaj((d) => d.placila);
  const supabase = await createClient();
  const klubId = await getKlubId();

  type Transakcija = {
    id: string; datum: string; znesek: number; sklic: string | null;
    placnik: string | null; opis: string | null; status: string;
    placilo_id: string | null; izpisek_ime: string | null;
  };
  type OdprtoPlacilo = {
    id: string; znesek: number; sklic: string | null; namen: string | null;
    clani: { ime: string; priimek: string } | null;
  };

  const [{ data: transRaw }, { data: placilaRaw }] = await Promise.all([
    supabase
      .from("banka_transakcije")
      .select("id, datum, znesek, sklic, placnik, opis, status, placilo_id, izpisek_ime")
      .eq("klub_id", klubId)
      .order("datum", { ascending: false })
      .limit(500),
    supabase
      .from("placila")
      .select("id, znesek, sklic, namen, clani(ime, priimek)")
      .eq("klub_id", klubId)
      .in("status", ["neplacano", "zapadlo", "delno"])
      .order("datum_zapadlosti", { ascending: true }),
  ]);

  const transakcije = (transRaw ?? []) as unknown as Transakcija[];
  const odprta = (placilaRaw ?? []) as unknown as OdprtoPlacilo[];

  return (
    <div className="max-w-6xl mx-auto">
      <Link
        href="/dashboard/placila"
        className="inline-flex items-center gap-2 text-sm font-medium text-navy-500 hover:text-navy-800 dark:text-dc-200 dark:hover:text-dc-50 mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Nazaj na plačila
      </Link>

      <PageHeader
        title="Bančni izpiski"
        description="Naložite izpisek iz spletne banke — sistem po sklicu predlaga, kdo je plačal."
      />

      <IzpiskiClient transakcije={transakcije} odprtaPlacila={odprta} />
    </div>
  );
}
