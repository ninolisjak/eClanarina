export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import SelekcijaModal from "@/components/SelekcijaModal";
import SelekcijaActions from "@/components/SelekcijaActions";
import { Users, Clock, UserCog, Layers, ChevronRight } from "lucide-react";

export default async function SelekcijePage() {
  const supabase = await createClient();
  const klubId = await getKlubId();

  type SelekcijaRow = {
    id: string; ime: string; trener: string | null; termin: string | null;
    clani: { count: number }[];
  };

  const { data: selekcijeRaw } = await supabase
    .from("selekcije")
    .select("id, ime, trener, termin, clani(count)")
    .eq("klub_id", klubId)
    .order("ime");

  const selekcije = (selekcijeRaw ?? []) as unknown as SelekcijaRow[];

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Selekcije"
        description="Skupine in selekcije v vašem klubu – trenerji, termini in člani."
        actions={<SelekcijaModal klubId={klubId} />}
      />

      {selekcije.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="flex justify-center mb-4"><Layers className="w-12 h-12 text-slate-300 dark:text-slate-600" /></div>
          <h2 className="text-xl font-bold text-navy-900 dark:text-dc-50 mb-2">Še ni selekcij</h2>
          <p className="text-base text-navy-500 dark:text-dc-200 mb-6 max-w-md mx-auto">
            Selekcije so skupine vašega kluba (npr. U13, U15, Veterani).
            Ustvarite jih in nato vanje razporedite člane.
          </p>
          <div className="flex justify-center">
            <SelekcijaModal klubId={klubId} />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {selekcije.map((s) => {
            const steviloClanov = s.clani?.[0]?.count ?? 0;
            return (
              <div
                key={s.id}
                className="card p-6 hover:border-brand-400 dark:hover:border-brand-500 transition relative"
              >
                <div className="flex items-start justify-between mb-4">
                  <Link
                    href={`/dashboard/selekcije/${s.id}`}
                    className="flex items-center gap-3 flex-1 min-w-0"
                  >
                    <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div className="text-xl font-bold text-navy-900 dark:text-dc-50 truncate">{s.ime}</div>
                  </Link>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="badge badge-info">{steviloClanov}</span>
                    <SelekcijaActions klubId={klubId} selekcija={s} />
                  </div>
                </div>

                <Link href={`/dashboard/selekcije/${s.id}`} className="block space-y-3">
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
                  <div className="flex items-center justify-end pt-2">
                    <span className="text-sm text-brand-600 dark:text-brand-400 inline-flex items-center gap-1">
                      Odpri <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
