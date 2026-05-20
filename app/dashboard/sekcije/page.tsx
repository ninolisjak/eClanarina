import PageHeader from "@/components/PageHeader";
import { sections, members } from "@/lib/mockData";
import { Plus, Users, Clock, UserCog, ChevronRight } from "lucide-react";

export default function SekcijePage() {
  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Sekcije"
        description="Skupine in selekcije v vašem klubu – trenerji, termini in člani."
        actions={
          <button className="btn-primary">
            <Plus className="w-5 h-5" />
            Dodaj sekcijo
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {sections.map((s) => {
          const clani = members.filter((m) => m.sekcija === s.ime);
          const aktivni = clani.filter((m) => m.status === "aktiven").length;
          return (
            <div
              key={s.id}
              className="card p-6 hover:border-brand-300 dark:hover:border-brand-500 transition cursor-pointer"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="text-xl font-bold text-slate-900 dark:text-white">{s.ime}</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    {aktivni} aktivnih članov
                  </div>
                </div>
                <span className="badge badge-info">{s.steviloClanov}</span>
              </div>

              <div className="space-y-3 mb-5">
                <div className="flex items-center gap-3 text-base text-slate-700 dark:text-slate-300">
                  <UserCog className="w-5 h-5 text-slate-400" />
                  <span>Trener: <strong>{s.trener}</strong></span>
                </div>
                <div className="flex items-center gap-3 text-base text-slate-700 dark:text-slate-300">
                  <Clock className="w-5 h-5 text-slate-400" />
                  <span>{s.termin}</span>
                </div>
                <div className="flex items-center gap-3 text-base text-slate-700 dark:text-slate-300">
                  <Users className="w-5 h-5 text-slate-400" />
                  <span>
                    {clani.length} članov ({aktivni} aktivnih)
                  </span>
                </div>
              </div>

              <button className="btn-secondary w-full">
                Odpri sekcijo
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
