import { createClient as createAdminClient } from "@supabase/supabase-js";
import { randomBytes } from "crypto";
import { sendMail, isMailerConfigured } from "@/lib/mailer";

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
</style></head><body><div class="wrap">${body}</div></body></html>`;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");
  const action = url.searchParams.get("action") || "approve";

  if (!token) {
    return new Response(
      htmlPage("Napaka", `<h1 style="color:#dc2626">Manjka token</h1><p>Povezava ni veljavna.</p>`, "#dc2626"),
      { status: 400, headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!serviceKey || !supabaseUrl || !appUrl || !isMailerConfigured()) {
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
    .eq("approval_token", token)
    .maybeSingle();

  if (fetchErr || !lead) {
    return new Response(
      htmlPage("Napaka", `<h1 style="color:#dc2626">Neveljaven token</h1><p>Povezava ni veljavna ali pa je že bila uporabljena.</p>`, "#dc2626"),
      { status: 404, headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  if (lead.status !== "pending") {
    return new Response(
      htmlPage("Že obdelano", `<h1>Prijava že obdelana</h1><p>Status: <strong>${esc(lead.status)}</strong></p>`),
      { status: 200, headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  if (action === "reject") {
    await admin
      .from("leads")
      .update({ status: "rejected", rejected_at: new Date().toISOString() })
      .eq("id", lead.id);

    return new Response(
      htmlPage(
        "Zavrnjeno",
        `<h1 style="color:#64748b">Prijava zavrnjena</h1><p>Prijava <strong>${esc(lead.ime_kluba)}</strong> je bila označena kot zavrnjena. Uporabnik ni bil obveščen.</p>`,
        "#64748b"
      ),
      { headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  // Approve flow
  const userConfirmToken = randomBytes(24).toString("hex");

  const { error: updateErr } = await admin
    .from("leads")
    .update({
      status: "approved",
      approved_at: new Date().toISOString(),
      user_confirm_token: userConfirmToken,
    })
    .eq("id", lead.id);

  if (updateErr) {
    return new Response(
      htmlPage("Napaka", `<h1 style="color:#dc2626">Napaka pri shranjevanju</h1><p>${esc(updateErr.message)}</p>`, "#dc2626"),
      { status: 500, headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  const confirmUrl = `${appUrl}/api/leads/potrdi?token=${userConfirmToken}`;

  const userHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #16a34a;">Dobrodošli na klubis.si, ${esc(lead.ime)}!</h2>
      <p style="color: #475569; line-height: 1.6;">
        Vaša prijava za <strong>${esc(lead.ime_kluba)}</strong> je bila odobrena.
      </p>
      <p style="color: #475569; line-height: 1.6;">
        Za dokončanje registracije kliknite spodnji gumb. Po potrditvi vam bomo poslali povezavo za prvo prijavo.
      </p>
      <p style="margin: 32px 0;">
        <a href="${confirmUrl}" style="display: inline-block; background: #16a34a; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600;">Potrdi email in dokončaj registracijo</a>
      </p>
      <p style="color: #94a3b8; font-size: 12px;">
        Če gumb ne deluje, kopirajte to povezavo v brskalnik:<br/>
        <span style="word-break: break-all;">${confirmUrl}</span>
      </p>
    </div>
  `;

  const mailResult = await sendMail({
    to: lead.email,
    subject: "Vaša prijava je odobrena — potrdite email",
    html: userHtml,
  });

  if (!mailResult.ok) {
    return new Response(
      htmlPage(
        "Napaka",
        `<h1 style="color:#dc2626">Mail ni bil poslan</h1><p>${esc(mailResult.error)}</p><p>Prijava je vseeno označena kot odobrena.</p>`,
        "#dc2626"
      ),
      { status: 500, headers: { "content-type": "text/html; charset=utf-8" } }
    );
  }

  return new Response(
    htmlPage(
      "Odobreno",
      `<h1>✓ Prijava odobrena</h1><p>Uporabnik <strong>${esc(lead.email)}</strong> je prejel potrditveni mail.</p><p style="color:#94a3b8;font-size:13px">Klub: ${esc(lead.ime_kluba)}</p>`
    ),
    { headers: { "content-type": "text/html; charset=utf-8" } }
  );
}
