import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Niste prijavljeni." }, { status: 401 });

  const { data: profilRaw } = await supabase
    .from("profili")
    .select("klub_id, vloga")
    .eq("id", user.id)
    .maybeSingle();
  const profil = profilRaw as { klub_id: string | null; vloga: string } | null;

  if (!profil?.klub_id || profil.vloga === "clan") {
    return NextResponse.json({ error: "Dostop zavrnjen." }, { status: 403 });
  }

  const { clan_id } = (await req.json()) as { clan_id: string };
  if (!clan_id) return NextResponse.json({ error: "Manjka clan_id." }, { status: 400 });

  // Verify member belongs to this club
  const { data: clanRaw } = await supabase
    .from("clani")
    .select("id, ime, priimek, email, user_id")
    .eq("id", clan_id)
    .eq("klub_id", profil.klub_id)
    .maybeSingle();
  const clan = clanRaw as { id: string; ime: string; priimek: string; email: string | null; user_id: string | null } | null;

  if (!clan) return NextResponse.json({ error: "Član ni najden." }, { status: 404 });
  if (!clan.email) return NextResponse.json({ error: "Član nima e-poštnega naslova." }, { status: 400 });
  if (clan.user_id) return NextResponse.json({ error: "Član je že povabljen oz. ima dostop." }, { status: 400 });

  const adminUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  if (!serviceKey) return NextResponse.json({ error: "Strežniška konfiguracija manjka." }, { status: 500 });

  const adminClient = createAdminClient(adminUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: klubRaw } = await supabase
    .from("klubi")
    .select("ime")
    .eq("id", profil.klub_id)
    .maybeSingle();
  const imeKluba = (klubRaw as { ime: string } | null)?.ime ?? "eClanarina";

  const { error } = await adminClient.auth.admin.inviteUserByEmail(clan.email, {
    data: {
      ime: clan.ime,
      priimek: clan.priimek,
      vloga: "clan",
      clan_id: clan.id,
      klub_id: profil.klub_id,
    },
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/portal/dobrodosli`,
  });

  if (error) {
    // If user already exists in auth, re-send a magic link instead
    if (error.message.includes("already been registered")) {
      return NextResponse.json({ error: "Ta e-naslov je že registriran v sistemu." }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, imeKluba });
}
