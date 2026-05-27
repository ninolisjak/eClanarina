import clsx from "clsx";
import { fetchSuperadminLogs } from "@/app/actions/superadmin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Superadmin — Napake" };

const tipConfig: Record<string, { label: string; cls: string }> = {
  api_error:   { label: "API napaka",  cls: "badge-danger" },
  cron_result: { label: "Cron",        cls: "badge-warning" },
  lead_event:  { label: "Lead",        cls: "badge-info" },
  info:        { label: "Info",        cls: "badge-muted" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("sl-SI", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
}

export default async function NapakePage() {
  const logs = await fetchSuperadminLogs(200);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Napake &amp; Dogodki</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Zadnjih {logs.length} zapisov — logiranje je aktivno od implementacije panela
        </p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-navy-50 dark:bg-dc-700">
              <tr>
                <th className="table-th whitespace-nowrap">Čas</th>
                <th className="table-th">Tip</th>
                <th className="table-th">Izvor</th>
                <th className="table-th">Sporočilo</th>
                <th className="table-th">Podatki</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="table-td text-center text-slate-400 py-12">
                    Ni zapisov. Dogodki bodo prikazani, ko se bodo zgodili.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const tc = tipConfig[log.tip] ?? { label: log.tip, cls: "badge-muted" };
                  return (
                    <tr
                      key={log.id}
                      className={clsx(
                        "hover:bg-navy-50 dark:hover:bg-dc-400/40 transition",
                        log.tip === "api_error" && "bg-rose-50/50 dark:bg-rose-900/10"
                      )}
                    >
                      <td className="table-td text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(log.created_at)}
                      </td>
                      <td className="table-td">
                        <span className={clsx("badge", tc.cls)}>{tc.label}</span>
                      </td>
                      <td className="table-td">
                        <code className="text-xs bg-navy-100 dark:bg-dc-700 px-1.5 py-0.5 rounded text-navy-700 dark:text-dc-100">
                          {log.izvor}
                        </code>
                      </td>
                      <td className="table-td text-sm">{log.sporocilo}</td>
                      <td className="table-td">
                        {log.podatki ? (
                          <details className="text-xs">
                            <summary className="cursor-pointer text-brand-600 dark:text-dg-400 hover:underline select-none">
                              JSON
                            </summary>
                            <pre className="mt-2 p-2 bg-navy-50 dark:bg-dc-700 rounded text-navy-700 dark:text-dc-100 overflow-x-auto max-w-xs">
                              {JSON.stringify(log.podatki, null, 2)}
                            </pre>
                          </details>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
