export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

export default async function DobrodosliPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/prijava");

  const clanId = user.user_metadata?.clan_id as string | undefined;
  const klubId = user.user_metadata?.klub_id as string | undefined;

  if (clanId && klubId) {
    const adminClient = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Link auth user to clani row + set vloga = 'clan' on profil
    await adminClient.rpc("povezi_clan_z_uporabnikom", {
      p_clan_id: clanId,
      p_user_id: user.id,
    });
  }

  redirect("/portal");
}
