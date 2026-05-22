import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

const DOVOLJENE_VLOGE = ["blagajnik", "trener"];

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

  // Samo predsednik (admin/tajnik) lahko vabi osebje
  if (!profil?.klub_id || !["admin", "tajnik"].includes(profil.vloga)) {
    return NextResponse.json({ error: "Dostop zavrnjen." }, { status: 403 });
  }

  const { email, ime, priimek, vloga } = (await req.json()) as {
    email?: string; ime?: string; priimek?: string; vloga?: string;
  };

  if (!email || !vloga) return NextResponse.json({ error: "Manjka email ali vloga." }, { status: 400 });
  if (!DOVOLJENE_VLOGE.includes(vloga)) return NextResponse.json({ error: "Neveljavna vloga." }, { status: 400 });

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return NextResponse.json({ error: "Strežniška konfiguracija manjka." }, { status: 500 });

  const adminClient = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const redirectTo = `${process.env.NEXT_PUBLIC_APP_URL}/osebje/dobrodosli`;

  const { data, error } = await adminClient.auth.admin.generateLink({
    type: "invite",
    email,
    options: {
      data: {
        ime: ime || null,
        priimek: priimek || null,
        vloga,
        klub_id: profil.klub_id,
      },
      redirectTo,
    },
  });

  if (error) {
    if (error.message.includes("already been registered")) {
      return NextResponse.json({ error: "Ta e-naslov je že registriran v sistemu." }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, link: data.properties?.action_link });
}
