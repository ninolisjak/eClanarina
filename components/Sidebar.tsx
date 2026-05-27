"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  Home,
  Users,
  CreditCard,
  MessageSquare,
  Layers,
  Settings,
  HelpCircle,
  ShieldCheck,
} from "lucide-react";
import type { Dovoljenja } from "@/lib/auth/roles";

const nav = [
  { href: "/dashboard",            label: "Domov",     icon: Home,          tour: "domov",     show: (_d: Dovoljenja) => true },
  { href: "/dashboard/clani",      label: "Člani",     icon: Users,         tour: "clani",     show: (d: Dovoljenja) => d.clani !== false },
  { href: "/dashboard/placila",    label: "Plačila",   icon: CreditCard,    tour: "placila",   show: (d: Dovoljenja) => d.placila },
  { href: "/dashboard/sporocila",  label: "Sporočila", icon: MessageSquare, tour: "sporocila", show: (d: Dovoljenja) => d.sporocila },
  { href: "/dashboard/selekcije",  label: "Selekcije", icon: Layers,        tour: "selekcije", show: (d: Dovoljenja) => d.selekcije !== false },
  { href: "/dashboard/nastavitve", label: "Nastavitve",icon: Settings,      tour: "nastavitve",show: (d: Dovoljenja) => d.nastavitve },
];

export default function Sidebar({ perms, userEmail = "" }: { perms: Dovoljenja; userEmail?: string }) {
  const pathname = usePathname();
  const visibleNav = nav.filter((item) => item.show(perms));

  const superadminEmails = (process.env.NEXT_PUBLIC_SUPERADMIN_EMAILS ?? "")
    .split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  const isSuperadmin = superadminEmails.includes(userEmail.toLowerCase());

  return (
    <aside className="hidden lg:flex flex-col w-72 shrink-0 h-screen sticky top-0
                      bg-white border-r border-navy-100
                      dark:bg-dc-700 dark:border-dc-400/30">
      <Link
        href="/dashboard"
        className="flex items-center gap-3 px-6 py-5
                   border-b border-navy-100 dark:border-dc-400/30"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/klubis_logo_z_napisom.png"
          alt="Klubis"
          className="h-16 w-auto object-contain"
        />
      </Link>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {visibleNav.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              data-tour={item.tour}
              className={clsx(
                "flex items-center gap-4 px-4 py-3.5 rounded-xl text-lg font-medium transition",
                active
                  ? "bg-brand-500/10 text-brand-600 dark:bg-dc-400 dark:text-dg-400"
                  : "text-navy-700 hover:bg-navy-50 dark:text-dc-100 dark:hover:bg-dc-400 dark:hover:text-white"
              )}
            >
              <Icon
                className={clsx(
                  "w-6 h-6",
                  active
                    ? "text-brand-500 dark:text-dg-500"
                    : "text-navy-400 dark:text-dc-300"
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-navy-100 dark:border-dc-400/30 space-y-1">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("klubis:start-tour"))}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium
                     text-navy-600 hover:bg-navy-50
                     dark:text-dc-200 dark:hover:bg-dc-400 dark:hover:text-white transition"
        >
          <HelpCircle className="w-5 h-5 text-navy-400 dark:text-dc-200" />
          Vodič po aplikaciji
        </button>
        {isSuperadmin && (
          <Link
            href="/superadmin"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium
                       text-rose-600 hover:bg-rose-50
                       dark:text-rose-400 dark:hover:bg-rose-900/20 transition"
          >
            <ShieldCheck className="w-5 h-5" />
            Superadmin
          </Link>
        )}
      </div>
    </aside>
  );
}
