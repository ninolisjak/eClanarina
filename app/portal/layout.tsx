import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import PortalOdjavaButton from "@/components/PortalOdjavaButton";
import ClubThemeStyle from "@/components/ClubThemeStyle";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/prijava");

  const { data: profilRaw } = await supabase
    .from("profili")
    .select("ime, priimek, vloga, klub_id, klubi(ime)")
    .eq("id", user.id)
    .maybeSingle();

  type ProfilData = { ime: string | null; priimek: string | null; vloga: string; klub_id: string | null; klubi: { ime: string } | null };
  const profil = profilRaw as ProfilData | null;

  const imeKluba = profil?.klubi?.ime ?? "Klubis";
  const imeUporabnika = [profil?.ime, profil?.priimek].filter(Boolean).join(" ") || user.email!;
  const inicialke = ((profil?.ime?.[0] ?? "") + (profil?.priimek?.[0] ?? "")).toUpperCase() || "?";

  // Pull club colors so the member portal matches the admin theme.
  const { data: barveData } = profil?.klub_id
    ? await supabase
        .from("klubi")
        .select("barva_primary, barva_secondary")
        .eq("id", profil.klub_id)
        .maybeSingle()
    : { data: null };
  const barve = barveData as { barva_primary?: string | null; barva_secondary?: string | null } | null;

  return (
    <div className="min-h-screen flex flex-col bg-navy-50 dark:bg-dc-900">
      <ClubThemeStyle primary={barve?.barva_primary} secondary={barve?.barva_secondary} />
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-navy-100 dark:bg-dc-700/95 dark:border-dg-900/20">
        <div className="max-w-3xl mx-auto flex items-center gap-4 px-5 py-4">
          <Link href="/portal" className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/klubis_logo_z_napisom.png" alt="Klubis" className="h-8 w-auto object-contain" />
            <div>
              <div className="text-base font-bold text-navy-900 dark:text-dc-50 leading-tight">{imeKluba}</div>
              <div className="text-xs text-navy-400 dark:text-dc-300 leading-tight">Portal za člane</div>
            </div>
          </Link>

          <div className="flex-1" />

          <ThemeToggle />

          <div className="flex items-center gap-3 pl-4 border-l border-navy-100 dark:border-dg-900/20">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-semibold text-navy-900 dark:text-dc-50">{imeUporabnika}</div>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-accent-600 text-white grid place-items-center text-sm font-semibold">
              {inicialke}
            </div>
            <PortalOdjavaButton />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8">
        {children}
      </main>
    </div>
  );
}
