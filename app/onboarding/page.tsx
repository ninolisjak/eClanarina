"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import { Building2 } from "lucide-react";
import OnboardingWizard from "@/components/OnboardingWizard";

export default function OnboardingPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"creating" | "ready" | "error">("creating");
  const [napaka, setNapaka] = useState("");
  const [klubId, setKlubId] = useState("");
  const [imeKluba, setImeKluba] = useState("");
  const [userId, setUserId] = useState("");
  const [imeUporabnika, setImeUporabnika] = useState("");
  const [priimekUporabnika, setPriimekUporabnika] = useState("");

  useEffect(() => {
    const init = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push("/prijava");
        return;
      }

      const { data: profilRaw } = await supabase
        .from("profili")
        .select("klub_id, ime, priimek")
        .eq("id", user.id)
        .single();

      const profil = profilRaw as { klub_id: string | null; ime: string | null; priimek: string | null } | null;

      if (profil?.klub_id) {
        router.push("/dashboard");
        return;
      }

      // Ime kluba pride iz user_metadata (nastavi ga /api/leads/potrdi ob
      // ustvarjanju računa). sessionStorage ostane kot rezerva, ker se izgubi,
      // če uporabnik povezavo odpre na drugi napravi.
      const ime =
        sessionStorage.getItem("imeKluba") ||
        (user.user_metadata?.ime_kluba as string | undefined)?.trim() ||
        "Moj klub";
      sessionStorage.removeItem("imeKluba");

      const { error: rpcErr } = await supabase
        .rpc("registriraj_klub", { p_ime_kluba: ime });

      if (rpcErr) {
        setNapaka("Napaka pri ustvarjanju kluba. Poskusite znova.");
        setStatus("error");
        return;
      }

      const { data: newProfilRaw } = await supabase
        .from("profili")
        .select("klub_id")
        .eq("id", user.id)
        .single();

      const id = (newProfilRaw as { klub_id: string | null } | null)?.klub_id;
      if (!id) {
        setNapaka("Klub je ustvarjen, vendar ga ni mogoče naložiti.");
        setStatus("error");
        return;
      }

      setKlubId(id);
      setImeKluba(ime);
      setUserId(user.id);
      setImeUporabnika(profil?.ime ?? user.user_metadata?.ime ?? "");
      setPriimekUporabnika(profil?.priimek ?? user.user_metadata?.priimek ?? "");
      setStatus("ready");
    };

    init();
  }, [router]);

  if (status === "creating") {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md card p-10 text-center">
          <div className="flex justify-center mb-6">
            <Image src="/logo.png" alt="Klubis" width={64} height={64} className="rounded-2xl" />
          </div>
          <div className="flex justify-center mb-4">
            <Building2 className="w-12 h-12 text-brand-500 animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            Ustvarjam vaš klub…
          </h2>
          <p className="text-base text-slate-500 dark:text-slate-400">
            To bo trajalo samo sekundo.
          </p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md card p-10 text-center">
          <h2 className="text-2xl font-bold text-rose-600 dark:text-rose-400 mb-2">
            Prišlo je do napake
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-400 mb-6">{napaka}</p>
          <button onClick={() => window.location.reload()} className="btn-primary w-full">
            Poskusi znova
          </button>
        </div>
      </div>
    );
  }

  return <OnboardingWizard klubId={klubId} imeKluba={imeKluba} userId={userId} imeUporabnika={imeUporabnika} priimekUporabnika={priimekUporabnika} />;
}
