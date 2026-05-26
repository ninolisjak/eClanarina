import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-3">
            <Image src="/logo.png" alt="Klubis" width={56} height={56} className="rounded-2xl" />
            <span className="text-3xl font-bold text-slate-900 dark:text-white">Klubis</span>
          </Link>
          <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
            Upravljanje članov in članarin za vaš klub
          </p>
        </div>
        {children}
      </div>
    </div>
  );
}
