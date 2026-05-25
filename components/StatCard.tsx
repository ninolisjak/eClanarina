import React from "react";
import clsx from "clsx";
import { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  accent?: "brand" | "emerald" | "amber" | "rose";
}

const accents: Record<NonNullable<Props["accent"]>, string> = {
  brand: "bg-brand-50 text-brand-700 dark:bg-dc-400 dark:text-dg-500",
  emerald: "bg-emerald-50 text-emerald-700 dark:bg-dc-400 dark:text-dg-500",
  amber: "bg-amber-50 text-amber-700 dark:bg-dc-400 dark:text-amber-400",
  rose: "bg-rose-50 text-rose-700 dark:bg-dc-400 dark:text-rose-400",
};

export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "brand",
}: Props) {
  return (
    <div className="card p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-base text-slate-600 dark:text-slate-400">{label}</div>
          <div className="mt-2 text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
            {value}
          </div>
          {hint && <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">{hint}</div>}
        </div>
        <div className={clsx("p-3 rounded-xl", accents[accent])}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}
