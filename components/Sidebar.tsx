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

export default function Sidebar({ perms }: { perms: Dovoljenja }) {
  const pathname = usePathname();
  const visibleNav = nav.filter((item) => item.show(perms));

  return (
    <aside className="hidden lg:flex flex-col w-72 shrink-0 h-screen sticky top-0
                      bg-white border-r border-navy-100
                      dark:bg-dc-700 dark:border-dc-900">
      <Link
        href="/dashboard"
        className="flex items-center gap-3 px-6 py-5
                   border-b border-navy-100 dark:border-dc-900"
      >
        <div className="w-14 h-14 rounded-xl bg-navy-900 dark:bg-dc-900 shrink-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/eclanarina_logo_nobg.png" alt="eClanarina" className="w-full h-full object-cover" />
        </div>
        <div>
          <div className="text-lg font-bold text-navy-900 dark:text-dc-50">eClanarina</div>
          <div className="text-xs text-navy-400 dark:text-dc-200">Vaš klub na enem mestu</div>
        </div>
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
                  ? "bg-brand-500/10 text-brand-600 dark:bg-brand-500/20 dark:text-dc-50"
                  : "text-navy-700 hover:bg-navy-50 dark:text-dc-100 dark:hover:bg-dc-500"
              )}
            >
              <Icon
                className={clsx(
                  "w-6 h-6",
                  active
                    ? "text-brand-500 dark:text-brand-400"
                    : "text-navy-400 dark:text-dc-200"
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-navy-100 dark:border-dc-900">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("eclanarina:start-tour"))}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium
                     text-navy-600 hover:bg-navy-50
                     dark:text-dc-100 dark:hover:bg-dc-500 transition"
        >
          <HelpCircle className="w-5 h-5 text-navy-400 dark:text-dc-200" />
          Vodič po aplikaciji
        </button>
      </div>
    </aside>
  );
}
