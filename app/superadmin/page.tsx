import Link from "next/link";
import { Building2, Users, Clock, Euro } from "lucide-react";
import StatCard from "@/components/StatCard";
import { fetchSuperadminStats, fetchRecentActivity } from "@/app/actions/superadmin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Superadmin — Domov" };

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("sl-SI", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default async function SuperadminPage() {
  const [stats, activity] = await Promise.all([
    fetchSuperadminStats(),
    fetchRecentActivity(12),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Superadmin</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">Pregled platforme klubis.si</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <Link href="/superadmin/klubi" className="block hover:opacity-90 transition-opacity">
          <StatCard
            label="Klubi"
            value={String(stats.totalKlubi)}
            hint="registriranih klubov"
            icon={Building2}
            accent="brand"
          />
        </Link>
        <Link href="/superadmin/klubi" className="block hover:opacity-90 transition-opacity">
          <StatCard
            label="Člani"
            value={String(stats.totalClani)}
            hint="skupaj na platformi"
            icon={Users}
            accent="emerald"
          />
        </Link>
        <Link href="/superadmin/leadi?status=pending" className="block hover:opacity-90 transition-opacity">
          <StatCard
            label="Leadi v čakanju"
            value={String(stats.pendingLeadi)}
            hint="čakajo na odobritev"
            icon={Clock}
            accent={stats.pendingLeadi > 0 ? "amber" : "brand"}
          />
        </Link>
        <Link href="/superadmin/leadi?status=completed" className="block hover:opacity-90 transition-opacity">
          <StatCard
            label="Skupaj prihodek"
            value={`${stats.skupajPrihodek.toLocaleString("sl-SI", { minimumFractionDigits: 2 })} €`}
            hint="plačanih računov"
            icon={Euro}
            accent="emerald"
          />
        </Link>
      </div>

      {/* Activity feed */}
      <div>
        <h2 className="text-xl font-semibold text-slate-800 dark:text-white mb-4">Nedavna aktivnost</h2>
        <div className="card divide-y divide-navy-100 dark:divide-dc-400/30">
          {activity.length === 0 ? (
            <p className="px-6 py-8 text-center text-slate-400">Ni aktivnosti.</p>
          ) : (
            activity.map((event) => (
              <div key={event.id + event.created_at} className="flex items-start gap-4 px-6 py-4">
                <span
                  className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                    event.tip === "klub" ? "bg-brand-500" : "bg-amber-400"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-800 dark:text-slate-200 truncate">{event.opis}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{formatDate(event.created_at)}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
