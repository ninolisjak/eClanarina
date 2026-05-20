"use client";

import Link from "next/link";
import Image from "next/image";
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

const nav = [
  { href: "/dashboard", label: "Domov", icon: Home },
  { href: "/dashboard/clani", label: "Člani", icon: Users },
  { href: "/dashboard/placila", label: "Plačila", icon: CreditCard },
  { href: "/dashboard/sporocila", label: "Sporočila", icon: MessageSquare },
  { href: "/dashboard/sekcije", label: "Sekcije", icon: Layers },
  { href: "/dashboard/nastavitve", label: "Nastavitve", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-72 shrink-0 bg-white border-r border-slate-200 h-screen sticky top-0 dark:bg-slate-900 dark:border-slate-800">
      <Link
        href="/dashboard"
        className="flex items-center gap-3 px-6 py-5 border-b border-slate-200 dark:border-slate-800"
      >
        <Image
          src="/logo.png"
          alt="eClanarina"
          width={48}
          height={48}
          priority
          className="rounded-xl"
        />
        <div>
          <div className="text-xl font-bold text-slate-900 dark:text-white">eClanarina</div>
          <div className="text-sm text-slate-500 dark:text-slate-400">Vaš klub na enem mestu</div>
        </div>
      </Link>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {nav.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-4 px-4 py-3.5 rounded-xl text-lg font-medium transition",
                active
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                  : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              )}
            >
              <Icon className={clsx("w-6 h-6", active ? "text-brand-600 dark:text-brand-400" : "text-slate-400")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <a
          href="#pomoc"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <HelpCircle className="w-5 h-5 text-slate-400" />
          Potrebujem pomoč
        </a>
      </div>
    </aside>
  );
}
