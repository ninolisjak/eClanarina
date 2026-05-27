"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { LayoutDashboard, Users, Building2, AlertTriangle, Mail, ShieldCheck } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

const nav = [
  { href: "/superadmin",            label: "Domov",      icon: LayoutDashboard, exact: true },
  { href: "/superadmin/leadi",      label: "Leadi",      icon: Users,           exact: false },
  { href: "/superadmin/klubi",      label: "Klubi",      icon: Building2,       exact: false },
  { href: "/superadmin/napake",     label: "Napake",     icon: AlertTriangle,   exact: false },
  { href: "/superadmin/email-test", label: "Email test", icon: Mail,            exact: false },
];

export default function SuperadminTopnav({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-navy-100
                       dark:bg-dc-700/95 dark:border-dc-400/30">
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center gap-6 h-16">
        {/* Logo */}
        <Link href="/superadmin" className="shrink-0 flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/klubis_logo_z_napisom.png" alt="Klubis" className="h-8 w-auto object-contain" />
          <span className="hidden sm:flex items-center gap-1 text-xs font-semibold uppercase tracking-widest
                           text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/30
                           border border-rose-200 dark:border-rose-700/50 px-2 py-0.5 rounded-full">
            <ShieldCheck className="w-3 h-3" />
            Admin
          </span>
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-1 flex-1 overflow-x-auto">
          {nav.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition",
                  active
                    ? "bg-brand-500/10 text-brand-600 dark:bg-dc-400 dark:text-dg-400"
                    : "text-navy-600 hover:bg-navy-50 dark:text-dc-100 dark:hover:bg-dc-400"
                )}
              >
                <Icon className={clsx("w-4 h-4", active ? "text-brand-500 dark:text-dg-500" : "text-navy-400 dark:text-dc-300")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden md:block text-xs text-slate-500 dark:text-dc-300 truncate max-w-[160px]">
            {userEmail}
          </span>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition
                       text-navy-600 hover:bg-navy-50 dark:text-dc-100 dark:hover:bg-dc-400 border border-navy-200 dark:border-dc-400/40"
          >
            ← Dashboard
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
