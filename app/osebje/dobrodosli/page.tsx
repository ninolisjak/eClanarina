export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import NastaviGeslo from "./NastaviGeslo";

export default async function OsebjeDobrodosliPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/prijava");

  const klubId = user.user_metadata?.klub_id as string | undefined;
  const vloga = user.user_metadata?.vloga as string | undefined;
  const ime = (user.user_metadata?.ime as string | undefined) ?? "";

  if (klubId && vloga && ["blagajnik", "trener"].includes(vloga)) {
    const adminClient = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    await adminClient.rpc("povezi_osebje_z_klubom", {
      p_user_id: user.id,
      p_klub_id: klubId,
      p_vloga: vloga,
    });
  }

  return <NastaviGeslo ime={ime} />;
}
