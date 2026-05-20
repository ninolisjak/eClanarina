import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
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
  // Preveri, da je uporabnik prijavljen
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Niste prijavljeni." }, { status: 401 });
  }

  const { naslov, besedilo, prejemniki } = (await req.json()) as Body;

  if (!naslov || !besedilo) {
    return NextResponse.json({ error: "Manjka naslov ali besedilo." }, { status: 400 });
  }
  if (!Array.isArray(prejemniki) || prejemniki.length === 0) {
    return NextResponse.json({ error: "Ni prejemnikov." }, { status: 400 });
  }

  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;

  if (!emailUser || !emailPass) {
    return NextResponse.json(
      { error: "Email pošiljatelj ni nastavljen. Dodajte EMAIL_USER in EMAIL_PASS v .env.local." },
      { status: 500 }
    );
  }

  // Outlook / Hotmail SMTP
  const transporter = nodemailer.createTransport({
    host: "smtp-mail.outlook.com",
    port: 587,
    secure: false,
    requireTLS: true,
    auth: { user: emailUser, pass: emailPass },
  });

  // Filtriraj prejemnike, ki imajo email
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
      await transporter.sendMail({
        from: `"eClanarina" <${emailUser}>`,
        to: p.email,
        subject: naslov,
        text: personalized,
        html: personalized.replace(/\n/g, "<br>"),
      });
      poslano++;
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
