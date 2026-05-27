import Link from "next/link";
import clsx from "clsx";
import { fetchAllLeads } from "@/app/actions/superadmin";
import LeadiClientShell from "./LeadiClientShell";

export const dynamic = "force-dynamic";
export const metadata = { title: "Superadmin — Leadi" };

const statusi = [
  { value: "vsi",       label: "Vsi" },
  { value: "pending",   label: "Čaka" },
  { value: "approved",  label: "Odobreni" },
  { value: "rejected",  label: "Zavrnjeni" },
  { value: "confirmed", label: "Potrjeni" },
  { value: "completed", label: "Dokončani" },
];

export default async function LeadiPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const activeStatus = status ?? "vsi";
  const leads = await fetchAllLeads(activeStatus);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Leadi</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">
          Prijave z landing page — skupaj: {leads.length}
        </p>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-2">
        {statusi.map((s) => (
          <Link
            key={s.value}
            href={`/superadmin/leadi?status=${s.value}`}
            className={clsx(
              "px-4 py-2 rounded-xl text-sm font-medium transition border",
              activeStatus === s.value
                ? "bg-brand-500 text-white border-brand-500 dark:bg-dg-700 dark:border-dg-700"
                : "bg-white text-navy-700 border-navy-200 hover:bg-navy-50 dark:bg-dc-500 dark:text-dc-100 dark:border-dc-400/40 dark:hover:bg-dc-400"
            )}
          >
            {s.label}
          </Link>
        ))}
      </div>

      <LeadiClientShell leads={leads} />
    </div>
  );
}
