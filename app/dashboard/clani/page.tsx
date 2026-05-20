import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { members, formatEUR, formatDate } from "@/lib/mockData";
import { UserPlus, Download, Search, Filter } from "lucide-react";

export default function ClaniPage() {
  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Člani"
        description="Vsi člani vašega kluba na enem mestu."
        actions={
          <>
            <button className="btn-secondary">
              <Download className="w-5 h-5" />
              Izvozi v Excel
            </button>
            <button className="btn-primary">
              <UserPlus className="w-5 h-5" />
              Dodaj člana
            </button>
          </>
        }
      />

      <div className="card p-5 mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              placeholder="Poišči člana po imenu ali emailu…"
              className="input pl-12"
            />
          </div>
          <button className="btn-secondary">
            <Filter className="w-5 h-5" />
            Filtri
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <button className="badge badge-info">Vsi ({members.length})</button>
          <button className="badge badge-success">
            Aktivni ({members.filter((m) => m.status === "aktiven").length})
          </button>
          <button className="badge badge-warning">
            V mirovanju ({members.filter((m) => m.status === "v_mirovanju").length})
          </button>
          <button className="badge badge-muted">
            Neaktivni ({members.filter((m) => m.status === "neaktiven").length})
          </button>
          <button className="badge badge-danger">
            Z dolgom ({members.filter((m) => m.stanje < 0).length})
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-900/50">
              <tr>
                <th className="table-th">Ime in priimek</th>
                <th className="table-th">Kontakt</th>
                <th className="table-th">Sekcija</th>
                <th className="table-th">Članarina</th>
                <th className="table-th">Status</th>
                <th className="table-th">Vpisan</th>
                <th className="table-th text-right">Dolg</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr
                  key={m.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition cursor-pointer"
                >
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 grid place-items-center text-base font-semibold dark:bg-slate-800 dark:text-slate-200">
                        {m.ime[0]}
                        {m.priimek[0]}
                      </div>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {m.ime} {m.priimek}
                      </div>
                    </div>
                  </td>
                  <td className="table-td">
                    <div className="text-slate-700 dark:text-slate-300">{m.email}</div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">{m.telefon}</div>
                  </td>
                  <td className="table-td">{m.sekcija}</td>
                  <td className="table-td text-slate-600 dark:text-slate-400">{m.clanarina}</td>
                  <td className="table-td">
                    <StatusBadge status={m.status} />
                  </td>
                  <td className="table-td text-slate-600 dark:text-slate-400">
                    {formatDate(m.pridruzen)}
                  </td>
                  <td
                    className={`table-td text-right font-semibold ${
                      m.stanje < 0
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {m.stanje === 0 ? "—" : formatEUR(m.stanje)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
