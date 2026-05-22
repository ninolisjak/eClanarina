"use server";

import { createClient } from "@/lib/supabase/server";

export async function markTourSeen() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("profili").update({ vodic_viden: true }).eq("id", user.id);
}
