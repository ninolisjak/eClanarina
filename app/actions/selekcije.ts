"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

interface SelekcijaPayload {
  klub_id: string;
  ime: string;
  trener: string | null;
  termin: string | null;
  trener_id?: string | null;
}

export async function ustvariSelekcijo(payload: SelekcijaPayload) {
  const supabase = await createClient();
  const { error } = await supabase.from("selekcije").insert(payload);
  if (!error) revalidatePath("/dashboard/selekcije");
  return { error: error ? error.message : null };
}

export async function urediSelekcijo(id: string, payload: SelekcijaPayload) {
  const supabase = await createClient();
  const { error } = await supabase.from("selekcije").update(payload).eq("id", id);
  if (!error) {
    revalidatePath("/dashboard/selekcije");
    revalidatePath(`/dashboard/selekcije/${id}`);
  }
  return { error: error ? error.message : null };
}

export async function zbrisiSelekcijo(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("selekcije").delete().eq("id", id);
  if (!error) revalidatePath("/dashboard/selekcije");
  return { error: error ? error.message : null };
}
