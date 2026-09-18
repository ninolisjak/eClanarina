import { createClient } from "@/lib/supabase/server";
import { getCachedClaniSimple, getCachedPlacilaSimple } from "@/lib/supabase/cache";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { formatEUR, formatDate } from "@/lib/mockData";
import {
  Users, AlertTriangle, TrendingUp,
  UserPlus, Send, QrCode, FileText, ArrowRight,
  CheckCircle2, Circle,
} from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profil } = await supabase
    .from("profili")
    .select("ime, klub_id")
    .eq("id", user!.id)
    .maybeSingle();

  const klubId = (profil as { klub_id: string | null; ime: string | null } | null)?.klub_id ?? "";
  const imeUporabnika = (profil as { ime: string | null } | null)?.ime ?? "Nino";

  type ClanRow = { id: string; ime: string; priimek: string; email: string | null; status: string; selekcije: { ime: string } | null };
  type PlaciloRow = { id: string; znesek: number; namen: string | null; datum_zapadlosti: string | null; status: string; clani: { ime: string; priimek: string } | null };

  const [claniRaw, placilaRaw, klubRaw, tipiCountRaw] = await Promise.all([
    getCachedClaniSimple(klubId),
    getCachedPlacilaSimple(klubId),
    supabase.from("klubi").select("ime, iban").eq("id", klubId).maybeSingle(),
    supabase.from("tipi_clanarin").select("id", { count: "exact", head: true }).eq("klub_id", klubId),
  ]);

  const clani = (claniRaw ?? []) as unknown as ClanRow[];
  const placila = (placilaRaw ?? []) as unknown as PlaciloRow[];
  const iban = (klubRaw.data as { iban: string | null } | null)?.iban ?? null;
  const imaIban = !!(iban && iban.trim());
  const imaClana = clani.length > 0;
  const imaPlacilo = placila.length > 0;
  const imaTip = (tipiCountRaw.count ?? 0) > 0;

  const checklistSteps = [
    { label: "Dodaj ime kluba", done: true, href: "/dashboard/nastavitve" },
    { label: "Dodaj IBAN", done: imaIban, href: "/dashboard/nastavitve" },
    { label: "Dodaj tip članarine", done: imaTip, href: "/dashboard/nastavitve" },
    { label: "Dodaj prvega člana", done: imaClana, href: "/dashboard/clani" },
    { label: "Ustvari prvo plačilo", done: imaPlacilo, href: "/dashboard/placila" },
  ];
  const doneCount = checklistSteps.filter((s) => s.done).length;
  const showChecklist = doneCount < 5;

  const aktivni = clani.filter((m) => m.status === "aktiven").length;
  const zapadli = placila.filter((p) => p.status === "zapadlo");
  const dolg = zapadli.reduce((s, p) => s + Number(p.znesek), 0);

  const placanaPlacila = placila.filter((p) => p.status === "placano");
  const mesecniPrihodek = placanaPlacila.reduce((s, p) => s + Number(p.znesek), 0);

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title={`Dober dan, ${imeUporabnika}`}
        description="Tukaj je hiter pregled vašega kluba. Spodaj je tisto, kar potrebuje vašo pozornost."
      />

      {/* Setup checklist */}
      {showChecklist && (
        <div className="card p-6 mb-8">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Vzpostavite vaš klub</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{doneCount}/5 korakov dokončanih</p>
          </div>
          <div className="space-y-2">
            {checklistSteps.map((step) => (
              <a
                key={step.label}
                href={step.done ? "#" : step.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  step.done
                    ? "text-slate-400 dark:text-slate-600 cursor-default pointer-events-none"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                }`}
              >
                {step.done
                  ? <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  : <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 shrink-0" />
                }
                <span className={step.done ? "line-through" : ""}>{step.label}</span>
                {!step.done && <ArrowRight className="w-4 h-4 ml-auto text-slate-400" />}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* TOP PRIORITY */}
      {zapadli.length > 0 && (
        <div className="card p-6 md:p-7 mb-8 border-2 border-rose-200 dark:border-rose-500/40 bg-rose-50/60 dark:bg-rose-500/10">
          <div className="flex flex-col md:flex-row md:items-center gap-5">
            <div className="p-4 rounded-2xl bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300 shrink-0">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <div className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">
                {zapadli.length}{" "}
                {zapadli.length === 1 ? "član še ni plačal" : "članov še ni plačalo"} članarine
              </div>
              <div className="text-base text-slate-700 dark:text-slate-300 mt-1">
                Skupaj manjka <strong>{formatEUR(dolg)}</strong>. Pošljite jim UPN nalog z QR kodo z enim klikom.
              </div>
            </div>
            <a href="/dashboard/placila" className="btn-primary w-full md:w-auto">
              <Send className="w-5 h-5" />
              Pošlji UPN naloge
            </a>
          </div>
        </div>
      )}

      {/* Empty state when no data yet */}
      {(clani ?? []).length === 0 && (
        <div className="card p-10 text-center mb-8">
          <div className="text-5xl mb-4">🏟️</div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Klub je prazen</h2>
          <p className="text-base text-slate-500 dark:text-slate-400 mb-6">
            Začnite z dodajanjem vaših prvih članov.
          </p>
          <a href="/dashboard/clani" className="btn-primary inline-flex">
            <UserPlus className="w-5 h-5" />
            Dodaj prvega člana
          </a>
        </div>
      )}

      {(clani ?? []).length > 0 && (
        <>
          {/* 3 KPI cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
            <StatCard label="Aktivni člani" value={`${aktivni}`}
              hint={`od ${(clani ?? []).length} skupaj v klubu`} icon={Users} accent="brand" />
            <StatCard label="Skupaj prejeto" value={formatEUR(mesecniPrihodek)}
              hint="iz plačanih članarin" icon={TrendingUp} accent="emerald" />
            <StatCard label="Dolg članov" value={formatEUR(dolg)}
              hint={`${zapadli.length} zapadlih plačil`} icon={AlertTriangle} accent="rose" />
          </div>
        </>
      )}

      {/* Quick actions */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Kaj želite narediti?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <a href="/dashboard/clani" className="quick-tile">
            <div className="p-3 rounded-xl text-white bg-gradient-to-br from-brand-500 to-accent-500">
              <UserPlus className="w-7 h-7" />
            </div>
            <div>
              <div className="text-lg font-semibold text-slate-900 dark:text-white">Dodaj novega člana</div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">Vpišite ime, kontakt in selekcijo</div>
            </div>
          </a>
          <a href="/dashboard/placila" className="quick-tile">
            <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              <QrCode className="w-7 h-7" />
            </div>
            <div>
              <div className="text-lg font-semibold text-slate-900 dark:text-white">Ustvari UPN plačilo</div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">QR koda za skeniranje v banki</div>
            </div>
          </a>
          <a href="/dashboard/sporocila" className="quick-tile">
            <div className="p-3 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
              <Send className="w-7 h-7" />
            </div>
            <div>
              <div className="text-lg font-semibold text-slate-900 dark:text-white">Pošlji sporočilo</div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">Email ali SMS vsem članom</div>
            </div>
          </a>
          <a href="/dashboard/clani" className="quick-tile">
            <div className="p-3 rounded-xl bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200">
              <FileText className="w-7 h-7" />
            </div>
            <div>
              <div className="text-lg font-semibold text-slate-900 dark:text-white">Izvozi seznam</div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">Excel ali PDF za tiskanje</div>
            </div>
          </a>
        </div>
      </div>

      {/* Payments table */}
      {(placila ?? []).length > 0 && (
        <div className="card overflow-hidden mb-8">
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Zadnja plačila</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Kdo je že plačal in kdo še ne</p>
            </div>
            <a href="/dashboard/placila" className="btn-ghost">
              Vsa plačila <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-900/50">
                <tr>
                  <th className="table-th">Član</th>
                  <th className="table-th">Namen</th>
                  <th className="table-th text-right">Znesek</th>
                  <th className="table-th">Rok</th>
                  <th className="table-th">Stanje</th>
                </tr>
              </thead>
              <tbody>
                {(placila ?? []).slice(0, 6).map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                    <td className="table-td font-semibold">
                      {(p as any).clani?.ime} {(p as any).clani?.priimek}
                    </td>
                    <td className="table-td">{p.namen ?? "—"}</td>
                    <td className="table-td text-right font-semibold">{formatEUR(p.znesek)}</td>
                    <td className="table-td">{formatDate(p.datum_zapadlosti ?? "")}</td>
                    <td className="table-td"><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Members table */}
      {(clani ?? []).length > 0 && (
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Vaši člani</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Najnovejši vpisi</p>
            </div>
            <a href="/dashboard/clani" className="btn-ghost">
              Vsi člani <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-900/50">
                <tr>
                  <th className="table-th">Ime in priimek</th>
                  <th className="table-th">Selekcija</th>
                  <th className="table-th">Status</th>
                </tr>
              </thead>
              <tbody>
                {(clani ?? []).slice(0, 6).map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                    <td className="table-td">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 grid place-items-center text-base font-semibold dark:bg-slate-800 dark:text-slate-200">
                          {m.ime[0]}{m.priimek[0]}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">{m.ime} {m.priimek}</div>
                          <div className="text-sm text-slate-500 dark:text-slate-400">{m.email ?? "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="table-td">{(m as any).selekcije?.ime ?? "—"}</td>
                    <td className="table-td"><StatusBadge status={m.status} /></td>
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
