import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { formatEUR, formatDate } from "@/lib/mockData";
import { QrCode, Plus, Download, Send, CheckCircle2, XCircle, Wallet, Clock } from "lucide-react";

export default async function PlacilaPage() {
  const supabase = await createClient();
  const klubId = await getKlubId();

  type PlaciloRow = {
    id: string; znesek: number; namen: string | null; sklic: string | null;
    datum_placila: string | null; datum_zapadlosti: string | null; status: string;
    clani: { ime: string; priimek: string } | null;
  };

  const { data: placilaRaw } = await supabase
    .from("placila")
    .select("id, znesek, namen, sklic, datum_placila, datum_zapadlosti, status, clani(ime, priimek)")
    .eq("klub_id", klubId)
    .order("datum_zapadlosti", { ascending: false });

  const seznam = (placilaRaw ?? []) as unknown as PlaciloRow[];
  const placana = seznam.filter(p => p.status === "placano");
  const zapadli = seznam.filter(p => p.status === "zapadlo");
  const neplacani = seznam.filter(p => p.status === "neplacano");
  const skupajPrejeto = placana.reduce((s, p) => s + Number(p.znesek), 0);
  const skupajDolg = [...zapadli, ...neplacani].reduce((s, p) => s + Number(p.znesek), 0);

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Plačila"
        description="Pregled vseh članarin – kdo je plačal, kdo še ne in komu poslati opomnik."
        actions={
          <>
            <button className="btn-secondary"><Download className="w-5 h-5" />Izvozi</button>
            <button className="btn-primary"><Plus className="w-5 h-5" />Novo plačilo</button>
          </>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="text-base text-slate-600 dark:text-slate-400">Prejeto</div>
          </div>
          <div className="text-3xl font-bold">{formatEUR(skupajPrejeto)}</div>
          <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">{placana.length} plačil</div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
              <XCircle className="w-5 h-5" />
            </div>
            <div className="text-base text-slate-600 dark:text-slate-400">Za izterjavo</div>
          </div>
          <div className="text-3xl font-bold">{formatEUR(skupajDolg)}</div>
          <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {zapadli.length + neplacani.length} odprtih
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
              <Wallet className="w-5 h-5" />
            </div>
            <div className="text-base text-slate-600 dark:text-slate-400">Delež plačanih</div>
          </div>
          <div className="text-3xl font-bold">
            {seznam.length > 0 ? Math.round((placana.length / seznam.length) * 100) : 0}%
          </div>
          <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {placana.length} od {seznam.length}
          </div>
        </div>
      </div>

      {zapadli.length > 0 && (
        <div className="card p-6 mb-8 bg-brand-50/60 border-brand-200 dark:bg-brand-500/10 dark:border-brand-500/30">
          <div className="flex flex-col md:flex-row md:items-center gap-5">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 shrink-0">
              <QrCode className="w-10 h-10 text-brand-600 dark:text-brand-400" />
            </div>
            <div className="flex-1">
              <div className="text-lg font-bold text-slate-900 dark:text-white">
                UPN QR kode pripravljene za pošiljanje
              </div>
              <div className="text-base text-slate-700 dark:text-slate-300 mt-1">
                Sistem je avtomatsko ustvaril QR kode za vse člane z zapadlimi obveznostmi.
              </div>
            </div>
            <button className="btn-primary w-full md:w-auto">
              <Send className="w-5 h-5" />
              Pošlji vsem ({zapadli.length})
            </button>
          </div>
        </div>
      )}

      <div className="card p-5 mb-6">
        <div className="flex flex-wrap gap-2">
          <span className="badge badge-info">Vsa ({seznam.length})</span>
          <span className="badge badge-success"><CheckCircle2 className="w-3.5 h-3.5" /> Plačana ({placana.length})</span>
          <span className="badge badge-muted"><Clock className="w-3.5 h-3.5" /> Neplačana ({neplacani.length})</span>
          <span className="badge badge-danger"><XCircle className="w-3.5 h-3.5" /> Zapadla ({zapadli.length})</span>
        </div>
      </div>

      {seznam.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">💳</div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Še ni plačil</h2>
          <p className="text-base text-slate-500 dark:text-slate-400 mb-6">
            Ko boste dodali člane in jim določili članarine, bodo plačila prikazana tukaj.
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-900/50">
                <tr>
                  <th className="table-th">Član</th>
                  <th className="table-th">Namen</th>
                  <th className="table-th">Sklic</th>
                  <th className="table-th text-right">Znesek</th>
                  <th className="table-th">Rok</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Akcija</th>
                </tr>
              </thead>
              <tbody>
                {seznam.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                    <td className="table-td font-semibold">
                      {(p as any).clani?.ime} {(p as any).clani?.priimek}
                    </td>
                    <td className="table-td">{p.namen ?? "—"}</td>
                    <td className="table-td font-mono text-sm text-slate-500 dark:text-slate-400">
                      {p.sklic ?? "—"}
                    </td>
                    <td className="table-td text-right font-semibold">{formatEUR(Number(p.znesek))}</td>
                    <td className="table-td">{formatDate(p.datum_zapadlosti ?? "")}</td>
                    <td className="table-td"><StatusBadge status={p.status} /></td>
                    <td className="table-td text-right">
                      <button className="btn-ghost text-sm">
                        <QrCode className="w-4 h-4" /> QR
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
