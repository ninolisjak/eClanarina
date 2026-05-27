"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import { placilaTag } from "@/lib/supabase/cache";

export interface PlaciloPayload {
  clan_id: string;
  znesek: number;
  namen: string | null;
  sklic: string | null;
  datum_zapadlosti: string | null;
  datum_placila: string | null;
  status: string;
}

export async function dodajPlacilo(payload: PlaciloPayload) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase.from("placila").insert({ ...payload, klub_id: klubId });
  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/placila");
  revalidatePath("/dashboard");
  revalidateTag(placilaTag(klubId));
  return {};
}

export async function urediPlacilo(
  placiloId: string,
  patch: Partial<PlaciloPayload>,
) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase
    .from("placila")
    .update(patch)
    .eq("id", placiloId)
    .eq("klub_id", klubId);

  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/placila");
  revalidatePath("/dashboard");
  revalidateTag(placilaTag(klubId));
  return {};
}

export async function zbrisiPlacilo(placiloId: string) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase
    .from("placila")
    .delete()
    .eq("id", placiloId)
    .eq("klub_id", klubId);

  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/placila");
  revalidatePath("/dashboard");
  revalidateTag(placilaTag(klubId));
  return {};
}
