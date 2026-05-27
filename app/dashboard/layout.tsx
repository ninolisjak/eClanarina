import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import WalkthroughGuide from "@/components/WalkthroughGuide";
import ClubThemeStyle from "@/components/ClubThemeStyle";
import { dovoljenja, VLOGA_LABEL } from "@/lib/auth/roles";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/prijava");

  const { data: profilRaw } = await supabase
    .from("profili")
    .select("ime, priimek, klub_id, vloga, klubi(ime)")
    .eq("id", user.id)
    .maybeSingle();

  type ProfilData = { ime: string | null; priimek: string | null; klub_id: string | null; vloga: string; klubi: { ime: string } | null };
  const profil = profilRaw as ProfilData | null;

  const vloga = profil?.vloga ?? "clan";
  const perms = dovoljenja(vloga);

  // Člani nimajo dostopa do admin portala
  if (!perms.dashboard) redirect("/portal");
  if (!profil?.klub_id) redirect("/onboarding");

  // Separate query so a missing column (before migration) doesn't break the layout
  const { data: vodicData } = await supabase
    .from("profili")
    .select("vodic_viden")
    .eq("id", user.id)
    .maybeSingle();
  const vodicViden = (vodicData as { vodic_viden?: boolean } | null)?.vodic_viden ?? false;

  // Same defensive pattern for club colors — pre-migration these columns won't exist.
  const { data: barveData } = await supabase
    .from("klubi")
    .select("barva_primary, barva_secondary")
    .eq("id", profil.klub_id)
    .maybeSingle();
  const barve = barveData as { barva_primary?: string | null; barva_secondary?: string | null } | null;

  const imeKluba = profil?.klubi?.ime ?? "Moj klub";
  const imeUporabnika = [profil?.ime, profil?.priimek].filter(Boolean).join(" ") || user.email!;
  const inicialke = ((profil?.ime?.[0] ?? "") + (profil?.priimek?.[0] ?? "")).toUpperCase() || "?";
  const vlogaLabel = VLOGA_LABEL[vloga] ?? "";

  return (
    <div className="min-h-screen flex">
      <ClubThemeStyle primary={barve?.barva_primary} secondary={barve?.barva_secondary} />
      <Sidebar perms={perms} userEmail={user.email ?? ""} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          imeKluba={imeKluba}
          imeUporabnika={imeUporabnika}
          inicialke={inicialke}
          vlogaLabel={vlogaLabel}
        />
        <main className="flex-1 px-4 md:px-8 py-8">{children}</main>
      </div>
      <WalkthroughGuide seenInDb={vodicViden} />
    </div>
  );
}
