import { fetchAllKlubi } from "@/app/actions/superadmin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Superadmin — Klubi" };

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("sl-SI", {
    day: "2-digit", month: "2-digit", year: "numeric",
  });
}

export default async function KlubiPage() {
  const klubi = await fetchAllKlubi();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Klubi</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Registrirani klubi — skupaj: {klubi.length}
        </p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-navy-50 dark:bg-dc-700">
              <tr>
                <th className="table-th">Ime kluba</th>
                <th className="table-th">Email</th>
                <th className="table-th text-right">Člani</th>
                <th className="table-th text-right">Plačila</th>
                <th className="table-th">Registriran</th>
              </tr>
            </thead>
            <tbody>
              {klubi.length === 0 ? (
                <tr>
                  <td colSpan={5} className="table-td text-center text-slate-400 py-12">
                    Ni registriranih klubov.
                  </td>
                </tr>
              ) : (
                klubi.map((klub) => (
                  <tr key={klub.id} className="hover:bg-navy-50 dark:hover:bg-dc-400/40 transition">
                    <td className="table-td font-medium">{klub.ime}</td>
                    <td className="table-td text-sm text-slate-500">
                      {klub.email ? (
                        <a href={`mailto:${klub.email}`} className="text-brand-600 hover:underline dark:text-dg-400">
                          {klub.email}
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="table-td text-right tabular-nums">{klub.steviloCLanov}</td>
                    <td className="table-td text-right tabular-nums">{klub.steviloPLacil}</td>
                    <td className="table-td text-sm text-slate-500 whitespace-nowrap">
                      {formatDate(klub.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
