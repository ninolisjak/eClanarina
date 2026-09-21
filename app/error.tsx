"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

/**
 * Lovilec napak za vse strani pod korenskim layoutom (nadzorna plošča, portal,
 * onboarding …). Uporabnik dobi razumljivo slovensko sporočilo in pot nazaj,
 * namesto privzete Next.js strani v angleščini.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const zadeva = encodeURIComponent(
    `Napaka v aplikaciji${error.digest ? ` (koda ${error.digest})` : ""}`
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-dc-900">
      <div className="card p-8 max-w-lg w-full text-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-500/15 flex items-center justify-center mx-auto mb-5">
          <AlertTriangle className="w-7 h-7 text-amber-600 dark:text-amber-400" />
        </div>

        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Nekaj je šlo narobe
        </h1>
        <p className="text-base text-slate-500 dark:text-slate-400">
          Strani ni bilo mogoče prikazati. Vaši podatki so varni — poskusite znova,
          največkrat je težava začasna.
        </p>

        {error.digest && (
          <p className="mt-4 text-sm text-slate-400 dark:text-slate-500">
            Koda napake: <span className="font-mono">{error.digest}</span>
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 mt-7">
          <button onClick={reset} className="btn-primary flex-1">
            <RotateCcw className="w-5 h-5" />
            Poskusi znova
          </button>
          <Link href="/dashboard" className="btn-secondary flex-1">
            <Home className="w-5 h-5" />
            Na nadzorno ploščo
          </Link>
        </div>

        <p className="mt-6 text-base text-slate-500 dark:text-slate-400">
          Se ponavlja?{" "}
          <a
            href={`mailto:info@klubis.si?subject=${zadeva}`}
            className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            Sporočite nam
          </a>
        </p>
      </div>
    </div>
  );
}
