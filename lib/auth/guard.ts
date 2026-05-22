import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { dovoljenja, type Dovoljenja } from "./roles";

/** Vrne vlogo prijavljenega uporabnika (privzeto "clan"). */
export async function pridobiVlogo(): Promise<string> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/prijava");

  const { data } = await supabase
    .from("profili")
    .select("vloga")
    .eq("id", user.id)
    .maybeSingle();

  return (data as { vloga: string } | null)?.vloga ?? "clan";
}

/**
 * Preveri dostop do strani v dashboardu.
 * - Brez dostopa do dashboarda (član) → /portal
 * - Nima zahtevane pravice → /dashboard
 */
export async function zahtevaj(
  check?: (d: Dovoljenja) => boolean
): Promise<{ vloga: string; dovoljenja: Dovoljenja }> {
  const vloga = await pridobiVlogo();
  const d = dovoljenja(vloga);
  if (!d.dashboard) redirect("/portal");
  if (check && !check(d)) redirect("/dashboard");
  return { vloga, dovoljenja: d };
}
