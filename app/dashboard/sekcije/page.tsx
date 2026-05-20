import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import AddSekcijaModal from "@/components/AddSekcijaModal";
import { Users, Clock, UserCog, Layers, ChevronRight } from "lucide-react";

export default async function SekcijePage() {
  const supabase = await createClient();
  const klubId = await getKlubId();

  type SekcijaRow = {
    id: string; ime: string; trener: string | null; termin: string | null;
    clani: { count: number }[];
  };

  const { data: sekcijeRaw } = await supabase
    .from("sekcije")
    .select("id, ime, trener, termin, clani(count)")
    .eq("klub_id", klubId)
    .order("ime");

  const sekcije = (sekcijeRaw ?? []) as unknown as SekcijaRow[];

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Sekcije"
        description="Skupine in selekcije v vašem klubu – trenerji, termini in člani."
        actions={<AddSekcijaModal klubId={klubId} />}
      />

      {sekcije.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">🏟️</div>
          <h2 className="text-xl font-bold text-navy-900 dark:text-dc-50 mb-2">Še ni sekcij</h2>
          <p className="text-base text-navy-500 dark:text-dc-200 mb-6 max-w-md mx-auto">
            Sekcije so skupine ali selekcije vašega kluba (npr. U13, U15, Veterani).
            Ustvarite jih in nato vanje razporedite člane.
          </p>
          <div className="flex justify-center">
            <AddSekcijaModal klubId={klubId} />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {sekcije.map((s) => {
            const steviloClanov = s.clani?.[0]?.count ?? 0;
            return (
              <Link
                key={s.id}
                href={`/dashboard/sekcije/${s.id}`}
                className="card p-6 hover:border-brand-400 dark:hover:border-brand-500 transition block"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div className="text-xl font-bold text-navy-900 dark:text-dc-50">{s.ime}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="badge badge-info">{steviloClanov}</span>
                    <ChevronRight className="w-4 h-4 text-navy-300 dark:text-dc-200" />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-base text-navy-700 dark:text-dc-100">
                    <UserCog className="w-5 h-5 text-navy-300 dark:text-dc-200 shrink-0" />
                    <span>
                      {s.trener
                        ? <>Trener: <strong>{s.trener}</strong></>
                        : <span className="text-navy-400 dark:text-dc-200">Trener ni določen</span>
                      }
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-base text-navy-700 dark:text-dc-100">
                    <Clock className="w-5 h-5 text-navy-300 dark:text-dc-200 shrink-0" />
                    <span>{s.termin || <span className="text-navy-400 dark:text-dc-200">Termin ni določen</span>}</span>
                  </div>
                  <div className="flex items-center gap-3 text-base text-navy-700 dark:text-dc-100">
                    <Users className="w-5 h-5 text-navy-300 dark:text-dc-200 shrink-0" />
                    <span>{steviloClanov} {steviloClanov === 1 ? "član" : "članov"}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
