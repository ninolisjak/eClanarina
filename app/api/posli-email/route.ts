import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "@/lib/supabase/server";

interface Recipient {
  email: string;
  ime: string;
  priimek: string;
}

interface Body {
  naslov: string;
  besedilo: string;
  prejemniki: Recipient[];
}

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Niste prijavljeni." }, { status: 401 });
  }

  const { data: profilRaw } = await supabase
    .from("profili")
    .select("klub_id")
    .eq("id", user.id)
    .maybeSingle();
  const klubId = (profilRaw as { klub_id: string | null } | null)?.klub_id;

  let imeKluba = "eClanarina";
  if (klubId) {
    const { data: klubRaw } = await supabase
      .from("klubi")
      .select("ime")
      .eq("id", klubId)
      .maybeSingle();
    const ime = (klubRaw as { ime: string | null } | null)?.ime;
    if (ime && ime.trim() !== "") imeKluba = ime;
  }

  const { naslov, besedilo, prejemniki } = (await req.json()) as Body;

  if (!naslov || !besedilo) {
    return NextResponse.json({ error: "Manjka naslov ali besedilo." }, { status: 400 });
  }
  if (!Array.isArray(prejemniki) || prejemniki.length === 0) {
    return NextResponse.json({ error: "Ni prejemnikov." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !fromEmail) {
    return NextResponse.json(
      { error: "Email pošiljatelj ni nastavljen. Dodajte RESEND_API_KEY in RESEND_FROM_EMAIL v .env.local." },
      { status: 500 }
    );
  }

  const resend = new Resend(apiKey);

  const valid = prejemniki.filter((p) => p.email && p.email.includes("@"));
  if (valid.length === 0) {
    return NextResponse.json({ error: "Noben prejemnik nima veljavnega emaila." }, { status: 400 });
  }

  const errors: string[] = [];
  let poslano = 0;

  for (const p of valid) {
    const personalized = besedilo
      .replaceAll("{ime}", p.ime)
      .replaceAll("{priimek}", p.priimek);

    try {
      const { error } = await resend.emails.send({
        from: `${imeKluba} <${fromEmail}>`,
        to: p.email,
        subject: naslov,
        text: personalized,
        html: personalized.replace(/\n/g, "<br>"),
      });
      if (error) {
        errors.push(`${p.email}: ${error.message}`);
      } else {
        poslano++;
      }
    } catch (err: any) {
      errors.push(`${p.email}: ${err?.message ?? "neznana napaka"}`);
    }
  }

  return NextResponse.json({
    poslano,
    skupaj: valid.length,
    napake: errors,
  });
}
