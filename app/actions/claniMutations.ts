"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import { claniTag } from "@/lib/supabase/cache";

export interface ClanPatch {
  ime?: string;
  priimek?: string;
  email?: string | null;
  telefon?: string | null;
  datum_rojstva?: string | null;
  status?: string;
  selekcija_id?: string | null;
  tip_clanarine_id?: string | null;
  datum_vpisa?: string;
  /** Lastni meseci plačevanja; null = velja nastavitev tipa članarine. */
  meseci_clanarine?: number[] | null;
  clanarina_pavzirana?: boolean;
  clanarina_pavza_do?: string | null;
  clanarina_pavza_opomba?: string | null;
}

export interface NovClanPayload {
  ime: string;
  priimek: string;
  email: string | null;
  telefon: string | null;
  datum_rojstva: string | null;
  status: string;
  datum_vpisa: string;
  selekcija_id: string | null;
  tip_clanarine_id: string | null;
}

export async function dodajClana(payload: NovClanPayload) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase.from("clani").insert({ ...payload, klub_id: klubId });
  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/clani");
  revalidatePath("/dashboard");
  revalidateTag(claniTag(klubId));
  return {};
}

export async function urediClana(clanId: string, patch: ClanPatch) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase
    .from("clani")
    .update(patch)
    .eq("id", clanId)
    .eq("klub_id", klubId);

  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/clani");
  revalidatePath("/dashboard");
  revalidateTag(claniTag(klubId));
  return {};
}

export async function urediClaneKulkrat(ids: string[], patch: ClanPatch) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase
    .from("clani")
    .update(patch)
    .in("id", ids)
    .eq("klub_id", klubId);

  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/clani");
  revalidatePath("/dashboard");
  revalidateTag(claniTag(klubId));
  return {};
}
