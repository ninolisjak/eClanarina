"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import { klubTag, tipiTag } from "@/lib/supabase/cache";

// ---------------------------------------------------------------------------
// Club settings
// ---------------------------------------------------------------------------

export async function posodobiKlub(patch: Record<string, unknown>) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase.from("klubi").update(patch).eq("id", klubId);
  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/nastavitve");
  revalidatePath("/dashboard", "layout");
  revalidateTag(klubTag(klubId));
  return {};
}

// ---------------------------------------------------------------------------
// Membership types
// ---------------------------------------------------------------------------

export interface TipPayload {
  ime: string;
  cena: number;
  obdobje: string;
  opis: string | null;
}

export async function dodajTipClanarine(payload: TipPayload) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase
    .from("tipi_clanarin")
    .insert({ ...payload, klub_id: klubId });

  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/nastavitve");
  revalidateTag(tipiTag(klubId));
  return {};
}

export async function urediTipClanarine(tipId: string, payload: TipPayload) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase
    .from("tipi_clanarin")
    .update({ ...payload, klub_id: klubId })
    .eq("id", tipId);

  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/nastavitve");
  revalidateTag(tipiTag(klubId));
  return {};
}

export async function zbrisiTipClanarine(tipId: string) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase
    .from("tipi_clanarin")
    .delete()
    .eq("id", tipId)
    .eq("klub_id", klubId);

  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/nastavitve");
  revalidateTag(tipiTag(klubId));
  return {};
}
