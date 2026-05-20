"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import { Building2, CheckCircle2 } from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"creating" | "done" | "error">("creating");
  const [napaka, setNapaka] = useState("");

  useEffect(() => {
    const createKlub = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push("/prijava");
        return;
      }

      // Check if club already exists for this user
      const { data: profilRaw } = await supabase
        .from("profili")
        .select("klub_id")
        .eq("id", user.id)
        .single();

      const profil = profilRaw as { klub_id: string | null } | null;

      if (profil?.klub_id) {
        router.push("/dashboard");
        return;
      }

      const imeKluba = sessionStorage.getItem("imeKluba") || "Moj klub";
      sessionStorage.removeItem("imeKluba");

      // RPC naredi insert + profile update atomično s security definer (bypass RLS)
      const { error: rpcErr } = await supabase
        .rpc("registriraj_klub", { p_ime_kluba: imeKluba });

      if (rpcErr) {
        setNapaka("Napaka pri ustvarjanju kluba. Poskusite znova.");
        setStatus("error");
        return;
      }

      setStatus("done");
      setTimeout(() => router.push("/dashboard"), 1500);
    };

    createKlub();
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md card p-10 text-center">
        <div className="flex justify-center mb-6">
          <Image src="/logo.png" alt="eClanarina" width={64} height={64} className="rounded-2xl" />
        </div>

        {status === "creating" && (
          <>
            <div className="flex justify-center mb-4">
              <Building2 className="w-12 h-12 text-brand-500 animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              Ustvarjam vaš klub…
            </h2>
            <p className="text-base text-slate-500 dark:text-slate-400">
              To bo trajalo samo sekundo.
            </p>
          </>
        )}

        {status === "done" && (
          <>
            <div className="flex justify-center mb-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              Klub je pripravljen!
            </h2>
            <p className="text-base text-slate-500 dark:text-slate-400">
              Preusmerjamo vas na nadzorno ploščo…
            </p>
          </>
        )}

        {status === "error" && (
          <>
            <h2 className="text-2xl font-bold text-rose-600 dark:text-rose-400 mb-2">
              Prišlo je do napake
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-400 mb-6">{napaka}</p>
            <button onClick={() => window.location.reload()} className="btn-primary w-full">
              Poskusi znova
            </button>
          </>
        )}
      </div>
    </div>
  );
}
