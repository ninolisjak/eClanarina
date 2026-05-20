import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import {
  members,
  payments,
  formatEUR,
  formatDate,
  monthlyRevenue,
} from "@/lib/mockData";
import {
  Users,
  AlertTriangle,
  TrendingUp,
  UserPlus,
  Send,
  QrCode,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowRight,
} from "lucide-react";

function statusBadge(status: string) {
  switch (status) {
    case "placano":
      return (
        <span className="badge badge-success">
          <CheckCircle2 className="w-4 h-4" /> Plačano
        </span>
      );
    case "neplacano":
      return (
        <span className="badge badge-muted">
          <Clock className="w-4 h-4" /> Še ni plačano
        </span>
      );
    case "delno":
      return (
        <span className="badge badge-warning">
          <Clock className="w-4 h-4" /> Delno plačano
        </span>
      );
    case "zapadlo":
      return (
        <span className="badge badge-danger">
          <XCircle className="w-4 h-4" /> Zapadlo
        </span>
      );
    case "aktiven":
      return <span className="badge badge-success">Aktiven</span>;
    case "neaktiven":
      return <span className="badge badge-muted">Neaktiven</span>;
    case "v_mirovanju":
      return <span className="badge badge-warning">V mirovanju</span>;
    default:
      return <span className="badge badge-muted">{status}</span>;
  }
}

export default function DashboardPage() {
  const aktivni = members.filter((m) => m.status === "aktiven").length;
  const zapadli = payments.filter((p) => p.status === "zapadlo");
  const dolg = members.reduce(
    (sum, m) => sum + (m.stanje < 0 ? -m.stanje : 0),
    0
  );
  const mesecniPrihodek = monthlyRevenue[monthlyRevenue.length - 1].znesek;

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Dober dan, Nino 👋"
        description="Tukaj je hiter pregled vašega kluba. Spodaj je tisto, kar potrebuje vašo pozornost."
      />

      {/* TOP PRIORITY – what needs attention now */}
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
                Skupaj manjka <strong>{formatEUR(dolg)}</strong>. Pošljite jim opomnik z enim klikom.
              </div>
            </div>
            <button className="btn-primary w-full md:w-auto">
              <Send className="w-5 h-5" />
              Pošlji opomnike
            </button>
          </div>
        </div>
      )}

      {/* Three big numbers – the only stats that matter */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <StatCard
          label="Aktivni člani"
          value={`${aktivni}`}
          hint={`od ${members.length} skupaj v klubu`}
          icon={Users}
          accent="brand"
        />
        <StatCard
          label="Prihodek ta mesec"
          value={formatEUR(mesecniPrihodek)}
          hint="iz plačanih članarin"
          icon={TrendingUp}
          accent="emerald"
        />
        <StatCard
          label="Dolg članov"
          value={formatEUR(dolg)}
          hint={`${zapadli.length} zapadlih plačil`}
          icon={AlertTriangle}
          accent="rose"
        />
      </div>

      {/* Big, clear action buttons */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
          Kaj želite narediti?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="quick-tile">
            <div className="p-3 rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
              <UserPlus className="w-7 h-7" />
            </div>
            <div>
              <div className="text-lg font-semibold text-slate-900 dark:text-white">
                Dodaj novega člana
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Vpišite ime, kontakt in sekcijo
              </div>
            </div>
          </button>

          <button className="quick-tile">
            <div className="p-3 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              <QrCode className="w-7 h-7" />
            </div>
            <div>
              <div className="text-lg font-semibold text-slate-900 dark:text-white">
                Ustvari UPN plačilo
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                QR koda za skeniranje v banki
              </div>
            </div>
          </button>

          <button className="quick-tile">
            <div className="p-3 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
              <Send className="w-7 h-7" />
            </div>
            <div>
              <div className="text-lg font-semibold text-slate-900 dark:text-white">
                Pošlji sporočilo
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Email ali SMS vsem članom
              </div>
            </div>
          </button>

          <button className="quick-tile">
            <div className="p-3 rounded-xl bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200">
              <FileText className="w-7 h-7" />
            </div>
            <div>
              <div className="text-lg font-semibold text-slate-900 dark:text-white">
                Izvozi seznam
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Excel ali PDF za tiskanje
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Recent payments – wide, easy to read */}
      <div className="card overflow-hidden mb-8">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Zadnja plačila</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Kdo je že plačal in kdo še ne
            </p>
          </div>
          <button className="btn-ghost">
            Vsa plačila <ArrowRight className="w-4 h-4" />
          </button>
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
              {payments.slice(0, 6).map((p) => (
                <tr
                  key={p.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
                >
                  <td className="table-td font-semibold">{p.clanIme}</td>
                  <td className="table-td">{p.namen}</td>
                  <td className="table-td text-right font-semibold">
                    {formatEUR(p.znesek)}
                  </td>
                  <td className="table-td">{formatDate(p.zapadlost)}</td>
                  <td className="table-td">{statusBadge(p.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Members – simple list */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Vaši člani</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Najnovejši vpisi
            </p>
          </div>
          <button className="btn-ghost">
            Vsi člani <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-900/50">
              <tr>
                <th className="table-th">Ime in priimek</th>
                <th className="table-th">Sekcija</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Dolg</th>
              </tr>
            </thead>
            <tbody>
              {members.slice(0, 6).map((m) => (
                <tr
                  key={m.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
                >
                  <td className="table-td">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 grid place-items-center text-base font-semibold dark:bg-slate-800 dark:text-slate-200">
                        {m.ime[0]}
                        {m.priimek[0]}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {m.ime} {m.priimek}
                        </div>
                        <div className="text-sm text-slate-500 dark:text-slate-400">
                          {m.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="table-td">{m.sekcija}</td>
                  <td className="table-td">{statusBadge(m.status)}</td>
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
