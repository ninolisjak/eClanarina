import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { sendMail, isMailerConfigured } from "@/lib/mailer";
import { logEvent } from "@/lib/superadmin-log";

interface Body {
  email?: string;
  ime?: string;
  priimek?: string;
  imeKluba?: string;
  telefon?: string;
  soglasje?: boolean;
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(req: Request) {
  const { email, ime, priimek, imeKluba, telefon, soglasje } = (await req.json()) as Body;

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Neveljaven email." }, { status: 400 });
  }
  if (!ime?.trim() || !priimek?.trim() || !imeKluba?.trim()) {
    return NextResponse.json({ error: "Manjkajo obvezna polja." }, { status: 400 });
  }
  if (!soglasje) {
    return NextResponse.json(
      { error: "Za prijavo se morate strinjati s pogoji uporabe in politiko zasebnosti." },
      { status: 400 }
    );
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;
  const infoEmail = process.env.INFO_EMAIL || "info@klubis.si";

  if (!serviceKey || !supabaseUrl) {
    return NextResponse.json({ error: "Strežniška konfiguracija manjka." }, { status: 500 });
  }
  if (!appUrl || !isMailerConfigured()) {
    return NextResponse.json(
      { error: "Email pošiljatelj ali APP_URL ni nastavljen." },
      { status: 500 }
    );
  }

  const admin = createAdminClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Preveri če je email že enkrat aplikiral
  const { data: existing } = await admin
    .from("leads")
    .select("id, status")
    .eq("email", email)
    .in("status", ["pending", "approved", "confirmed", "completed"])
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      { error: "Vaša prijava je že prejeta. Kontaktirali vas bomo." },
      { status: 400 }
    );
  }

  const { data: lead, error: insertErr } = await admin
    .from("leads")
    .insert({
      email,
      ime: ime.trim(),
      priimek: priimek.trim(),
      ime_kluba: imeKluba.trim(),
      telefon: telefon?.trim() || null,
      soglasje_sprejeto_at: new Date().toISOString(),
    })
    .select("id, approval_token")
    .single();

  if (insertErr || !lead) {
    return NextResponse.json(
      { error: insertErr?.message || "Napaka pri shranjevanju prijave." },
      { status: 500 }
    );
  }

  const approveUrl = `${appUrl}/api/leads/odobri?token=${lead.approval_token}&action=approve`;
  const rejectUrl = `${appUrl}/api/leads/odobri?token=${lead.approval_token}&action=reject`;

  const adminHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #16a34a;">Nova prijava na klubis.si</h2>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <tr><td style="padding: 8px 0; color: #64748b;">Ime:</td><td style="padding: 8px 0;"><strong>${esc(ime)} ${esc(priimek)}</strong></td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Email:</td><td style="padding: 8px 0;"><strong>${esc(email)}</strong></td></tr>
        <tr><td style="padding: 8px 0; color: #64748b;">Klub:</td><td style="padding: 8px 0;"><strong>${esc(imeKluba)}</strong></td></tr>
        ${telefon ? `<tr><td style="padding: 8px 0; color: #64748b;">Telefon:</td><td style="padding: 8px 0;"><strong>${esc(telefon)}</strong></td></tr>` : ""}
      </table>
      <p style="margin: 24px 0;">
        <a href="${approveUrl}" style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-right: 8px;">Odobri prijavo</a>
        <a href="${rejectUrl}" style="display: inline-block; background: #f1f5f9; color: #475569; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Zavrni</a>
      </p>
      <p style="color: #94a3b8; font-size: 12px;">Po odobritvi bo uporabnik prejel mail s potrditvenim linkom za dokončanje registracije.</p>
    </div>
  `;

  const userHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #16a34a;">Hvala za prijavo, ${esc(ime)}!</h2>
      <p style="color: #475569; line-height: 1.6;">
        Prejeli smo vašo prijavo za <strong>${esc(imeKluba)}</strong>.
        Ekipa klubis.si bo vašo prijavo pregledala v najkrajšem možnem času.
      </p>
      <p style="color: #475569; line-height: 1.6;">
        Ko bo prijava odobrena, boste prejeli nov email s potrditvenim linkom za dokončanje registracije.
      </p>
      <p style="color: #94a3b8; font-size: 12px; margin-top: 32px;">
        Če imate vprašanja, nam pišite na <a href="mailto:${infoEmail}" style="color: #16a34a;">${infoEmail}</a>.
      </p>
    </div>
  `;

  const adminResult = await sendMail({
    to: infoEmail,
    replyTo: email,
    subject: `Nova prijava: ${imeKluba} (${ime} ${priimek})`,
    html: adminHtml,
  });

  const userResult = await sendMail({
    to: email,
    subject: "Prejeli smo vašo prijavo — klubis.si",
    html: userHtml,
  });

  if (!adminResult.ok || !userResult.ok) {
    const err = !adminResult.ok ? adminResult.error : !userResult.ok ? userResult.error : "neznana napaka";
    await logEvent("api_error", "/api/leads/prijava", "Mail ni bil poslan", { lead_id: lead.id, error: err });
    return NextResponse.json(
      { error: `Prijava shranjena, mail ni bil poslan: ${err}` },
      { status: 500 }
    );
  }

  await logEvent("lead_event", "/api/leads/prijava", `Nova prijava: ${imeKluba} (${email})`, { lead_id: lead.id, ime_kluba: imeKluba, email });

  return NextResponse.json({ ok: true });
}
