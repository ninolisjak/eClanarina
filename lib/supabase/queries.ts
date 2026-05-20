import { createClient } from "./server";

/** Returns the klub_id for the currently authenticated user. */
export async function getKlubId(): Promise<string> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Ni prijavljenega uporabnika");

  const { data } = await supabase
    .from("profili")
    .select("klub_id")
    .eq("id", user.id)
    .maybeSingle();

  const id = (data as { klub_id: string | null } | null)?.klub_id;
  if (!id) throw new Error("Klub ni najden");
  return id;
}
