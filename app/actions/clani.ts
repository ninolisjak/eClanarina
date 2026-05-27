"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getKlubId } from "@/lib/supabase/queries";
import { claniTag, placilaTag } from "@/lib/supabase/cache";

export interface ClanImportRow {
  ime: string;
  priimek: string;
  email: string | null;
  telefon: string | null;
  datum_rojstva: string | null;
  status: string;
}

export async function uvozClane(rows: ClanImportRow[]): Promise<{ uvozenih: number; napake: string[] }> {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const valid = rows.filter((r) => r.ime?.trim() && r.priimek?.trim());
  const napake: string[] = [];

  if (valid.length === 0) {
    return { uvozenih: 0, napake: ["Ni veljavnih vrstic (vsaka mora imeti Ime in Priimek)."] };
  }

  const payload = valid.map((r) => ({
    klub_id: klubId,
    ime: r.ime.trim(),
    priimek: r.priimek.trim(),
    email: r.email?.trim() || null,
    telefon: r.telefon?.trim() || null,
    datum_rojstva: r.datum_rojstva || null,
    status: ["aktiven", "neaktiven", "v_mirovanju"].includes(r.status) ? r.status : "aktiven",
  }));

  const { error } = await supabase.from("clani").insert(payload);

  if (error) {
    return { uvozenih: 0, napake: [error.message] };
  }

  revalidatePath("/dashboard/clani");
  revalidateTag(claniTag(klubId));
  return { uvozenih: payload.length, napake };
}

export async function odstraniClana(clanId: string): Promise<{ napaka?: string }> {
  const supabase = await createClient();
  const klubId = await getKlubId();

  // Verify the member belongs to this club before deleting
  const { data: clan } = await supabase
    .from("clani")
    .select("id, user_id")
    .eq("id", clanId)
    .eq("klub_id", klubId)
    .single();

  if (!clan) return { napaka: "Član ne obstaja ali nimate dostopa." };

  const { error } = await supabase.from("clani").delete().eq("id", clanId);

  // GDPR right-to-erasure: delete linked auth user if one exists
  if (!error && clan.user_id) {
    const admin = createAdminClient();
    await admin.auth.admin.deleteUser(clan.user_id);
  }

  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/clani");
  revalidateTag(claniTag(klubId));
  revalidateTag(placilaTag(klubId));
  return {};
}
