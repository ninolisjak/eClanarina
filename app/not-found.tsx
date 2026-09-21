import Link from "next/link";
import type { Metadata } from "next";
import { Compass, Home, LogIn } from "lucide-react";

export const metadata: Metadata = {
  title: "Stran ne obstaja",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-dc-900">
      <div className="card p-8 max-w-lg w-full text-center">
        <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-dg-900/30 flex items-center justify-center mx-auto mb-5">
          <Compass className="w-7 h-7 text-brand-600 dark:text-dg-400" />
        </div>

        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Te strani ni
        </h1>
        <p className="text-base text-slate-500 dark:text-slate-400">
          Povezava je morda zastarela ali napačno prepisana.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 mt-7">
          <Link href="/" className="btn-secondary flex-1">
            <Home className="w-5 h-5" />
            Na domačo stran
          </Link>
          <Link href="/dashboard" className="btn-primary flex-1">
            <LogIn className="w-5 h-5" />
            V aplikacijo
          </Link>
        </div>
      </div>
    </div>
  );
}
