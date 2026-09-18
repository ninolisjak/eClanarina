import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendMail, isMailerConfigured } from "@/lib/mailer";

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

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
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
  if (!klubId) {
    return NextResponse.json({ error: "Uporabnik ni povezan s klubom." }, { status: 403 });
  }

  let imeKluba = "Klubis";
  let emailKluba: string | null = null;
  const { data: klubRaw } = await supabase
    .from("klubi")
    .select("ime, email")
    .eq("id", klubId)
    .maybeSingle();
  const k = klubRaw as { ime: string | null; email: string | null } | null;
  if (k?.ime && k.ime.trim() !== "") imeKluba = k.ime;
  if (k?.email && k.email.includes("@")) emailKluba = k.email;

  const { naslov, besedilo, prejemniki } = (await req.json()) as Body;

  if (!naslov || !besedilo) {
    return NextResponse.json({ error: "Manjka naslov ali besedilo." }, { status: 400 });
  }
  if (!Array.isArray(prejemniki) || prejemniki.length === 0) {
    return NextResponse.json({ error: "Ni prejemnikov." }, { status: 400 });
  }

  if (!isMailerConfigured()) {
    return NextResponse.json(
      { error: "Email pošiljatelj ni nastavljen. Dodajte SMTP_HOST, SMTP_PORT, EMAIL_USER in EMAIL_PASS v okolje." },
      { status: 500 }
    );
  }

  // Prejemniki morajo biti člani tega kluba — ne dovolimo pošiljanja na poljubne naslove.
  const { data: claniRaw } = await supabase
    .from("clani")
    .select("email")
    .eq("klub_id", klubId)
    .not("email", "is", null);
  const dovoljeni = new Set(
    ((claniRaw ?? []) as { email: string | null }[])
      .map((c) => c.email?.trim().toLowerCase())
      .filter((e): e is string => !!e)
  );

  const valid = prejemniki.filter((p) => p.email && p.email.includes("@") && dovoljeni.has(p.email.trim().toLowerCase()));
  if (valid.length === 0) {
    return NextResponse.json({ error: "Noben prejemnik nima veljavnega emaila." }, { status: 400 });
  }

  const errors: string[] = [];
  let poslano = 0;

  for (const p of valid) {
    const personalized = besedilo
      .replaceAll("{ime}", p.ime ?? "")
      .replaceAll("{priimek}", p.priimek ?? "");

    const r = await sendMail({
      to: p.email,
      subject: naslov,
      text: personalized,
      html: `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;line-height:1.6">${esc(personalized).replace(/\n/g, "<br>")}</div>`,
      fromName: imeKluba,
      replyTo: emailKluba ?? undefined,
    });
    if (r.ok) poslano++;
    else errors.push(`${p.email}: ${r.error}`);
  }

  return NextResponse.json({
    poslano,
    skupaj: valid.length,
    napake: errors,
  });
}
