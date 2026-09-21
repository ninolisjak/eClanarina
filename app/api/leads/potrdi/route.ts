import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { logEvent } from "@/lib/superadmin-log";
import { sendMail } from "@/lib/mailer";
import { welcomeHtml } from "@/lib/emails/onboarding";
import { prvaPrijavaHtml, prvaPrijavaText, prvaPrijavaSubject } from "@/lib/emails/prva-prijava";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function htmlPage(title: string, body: string, color: string = "#16a34a") {
  return `<!doctype html>
<html lang="sl"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f0; margin: 0; padding: 0; }
  .wrap { max-width: 520px; margin: 80px auto; padding: 40px; background: white; border-radius: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.04); text-align: center; }
  h1 { color: ${color}; margin: 0 0 16px; font-size: 24px; }
  p { color: #475569; line-height: 1.6; margin: 0 0 12px; }
  a.btn { display: inline-block; margin-top: 20px; background: ${color}; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; }
</style></head><body><div class="wrap">${body}</div></body></html>`;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");

  if (!token) {
    return new Response(
      htmlPage("Napaka", `<h1 style="color:#dc2626">Manjka token</h1><p>Povezava ni veljavna.</p>`, "#dc2626"),
      { status: 400, headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!serviceKey || !supabaseUrl || !appUrl) {
    return new Response(
      htmlPage("Napaka", `<h1 style="color:#dc2626">Konfiguracija manjka</h1>`, "#dc2626"),
      { status: 500, headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  const admin = createAdminClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: lead, error: fetchErr } = await admin
    .from("leads")
    .select("id, email, ime, priimek, ime_kluba, status")
    .eq("user_confirm_token", token)
    .maybeSingle();

  if (fetchErr || !lead) {
    return new Response(
      htmlPage("Napaka", `<h1 style="color:#dc2626">Neveljaven link</h1><p>Povezava ni veljavna ali pa je že potekla.</p>`, "#dc2626"),
      { status: 404, headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  if (lead.status === "completed") {
    return new Response(
      htmlPage(
        "Že potrjeno",
        `<h1>✓ Račun je že aktiviran</h1><p>Prijavite se z magic linkom, ki smo vam ga poslali.</p><a class="btn" href="${appUrl}/prijava">Pojdi na prijavo</a>`
      ),
      { headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  if (lead.status !== "approved" && lead.status !== "confirmed") {
    return new Response(
      htmlPage(
        "Napaka",
        `<h1 style="color:#dc2626">Prijava ni odobrena</h1><p>Status: <strong>${esc(lead.status)}</strong></p>`,
        "#dc2626"
      ),
      { status: 400, headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  // Ustvari Supabase auth uporabnika (če še ne obstaja).
  // Magic link bo poslal Supabase sam preko generateLink(type='magiclink').
  let userId: string | null = null;

  const { data: existingByEmail } = await admin.auth.admin.listUsers();
  const found = existingByEmail?.users?.find((u) => u.email?.toLowerCase() === lead.email.toLowerCase());

  if (found) {
    userId = found.id;
  } else {
    const { data: created, error: createErr } = await admin.auth.admin.createUser({
      email: lead.email,
      email_confirm: true,
      user_metadata: {
        ime: lead.ime,
        priimek: lead.priimek,
        ime_kluba: lead.ime_kluba,
      },
    });
    if (createErr || !created.user) {
      await logEvent("api_error", "/api/leads/potrdi", "Napaka pri ustvarjanju računa", { lead_id: lead.id, error: createErr?.message });
      return new Response(
        htmlPage(
          "Napaka",
          `<h1 style="color:#dc2626">Napaka pri ustvarjanju računa</h1><p>${esc(createErr?.message ?? "neznana napaka")}</p>`,
          "#dc2626"
        ),
        { status: 500, headers: { "content-type": "text/html; charset=utf-8" } }
      );
    }
    userId = created.user.id;
  }

  // Generiraj povezavo za prvo prijavo. `generateLink` je NE pošlje — vrne jo,
  // zato jo pošljemo sami prek našega SMTP-ja. Uporabnik pristane na strani za
  // nastavitev gesla (račun je ustvarjen brez njega), od tam pa ga layout sam
  // pelje v onboarding, ker kluba še nima.
  const { data: linkData, error: linkErr } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email: lead.email,
    options: {
      redirectTo: `${appUrl}/ponastavi-geslo`,
    },
  });

  const povezava = linkData?.properties?.action_link;

  if (linkErr || !povezava) {
    await logEvent("api_error", "/api/leads/potrdi", "Napaka pri generiranju povezave za prvo prijavo", { lead_id: lead.id, error: linkErr?.message });
    return new Response(
      htmlPage(
        "Napaka",
        `<h1 style="color:#dc2626">Napaka pri pripravi prijave</h1><p>${esc(linkErr?.message ?? "povezave ni bilo mogoče ustvariti")}</p>`,
        "#dc2626"
      ),
      { status: 500, headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  const posiljka = await sendMail({
    to: lead.email,
    subject: prvaPrijavaSubject(lead.ime_kluba),
    text: prvaPrijavaText(lead.ime, lead.ime_kluba, povezava),
    html: prvaPrijavaHtml(lead.ime, lead.ime_kluba, povezava),
  });

  if (!posiljka.ok) {
    await logEvent("api_error", "/api/leads/potrdi", "Povezave za prvo prijavo ni bilo mogoče poslati", { lead_id: lead.id, error: posiljka.error });
    return new Response(
      htmlPage(
        "Napaka",
        `<h1 style="color:#dc2626">Sporočila ni bilo mogoče poslati</h1><p>Poskusite znova čez nekaj minut ali nam pišite na info@klubis.si.</p>`,
        "#dc2626"
      ),
      { status: 500, headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  await admin
    .from("leads")
    .update({
      status: "completed",
      confirmed_at: new Date().toISOString(),
      user_confirm_token: null,
    })
    .eq("id", lead.id);

  await logEvent("lead_event", "/api/leads/potrdi", `Prijava dokončana: ${lead.ime_kluba} (${lead.email})`, { lead_id: lead.id, email: lead.email });

  // Welcome email — fire and forget, never block the response
  sendMail({
    to: lead.email,
    subject: `Dobrodošli na klubis.si — kako začeti`,
    html: welcomeHtml(lead.ime, lead.ime_kluba, appUrl),
  }).catch(() => {/* silent — non-critical */});

  return new Response(
    htmlPage(
      "Potrjeno",
      `<h1>✓ Email potrjen!</h1>
       <p>Hvala, <strong>${esc(lead.ime)}</strong>. Vaš račun je pripravljen.</p>
       <p>Na <strong>${esc(lead.email)}</strong> smo poslali povezavo za prvo prijavo. Kliknite jo in dokončajte postavitev kluba.</p>
       <a class="btn" href="${appUrl}/prijava">Pojdi na prijavo</a>`
    ),
    { headers: { "content-type": "text/html; charset=utf-8" } }
  );
}
