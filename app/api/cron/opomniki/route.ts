import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";
import { logEvent } from "@/lib/superadmin-log";

// Vercel Cron calls this with GET. Secured by CRON_SECRET header.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey  = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json({ error: "Supabase env vars missing" }, { status: 500 });
  }

  const resendKey  = process.env.RESEND_API_KEY;
  const fromEmail  = process.env.RESEND_FROM_EMAIL;
  if (!resendKey || !fromEmail) {
    return NextResponse.json({ error: "Resend env vars missing" }, { status: 500 });
  }

  // Use service role to bypass RLS — cron has no user session
  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });
  const resend = new Resend(resendKey);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().slice(0, 10);

  // Load all active reminder configs
  const { data: nastavitve, error: navErr } = await supabase
    .from("opomniki_nastavitve")
    .select("klub_id, dni_pred, poslji_zapadle, predmet, besedilo")
    .eq("aktiven", true);

  if (navErr) {
    return NextResponse.json({ error: navErr.message }, { status: 500 });
  }
  if (!nastavitve || nastavitve.length === 0) {
    return NextResponse.json({ poslano: 0, info: "Ni aktivnih konfiguracij" });
  }

  let skupajPoslano = 0;
  const napake: string[] = [];

  for (const nav of nastavitve) {
    // Compute the cutoff date: payments due within dni_pred days from today
    const cutoff = new Date(today);
    cutoff.setDate(cutoff.getDate() + nav.dni_pred);
    const cutoffStr = cutoff.toISOString().slice(0, 10);

    // Fetch open payments for this club within window
    const statusFilter = nav.poslji_zapadle
      ? ["neplacano", "zapadlo"]
      : ["neplacano"];

    const { data: placila, error: plErr } = await supabase
      .from("placila")
      .select("id, znesek, namen, datum_zapadlosti, clani(ime, priimek, email), klubi(ime)")
      .eq("klub_id", nav.klub_id)
      .in("status", statusFilter)
      .not("datum_zapadlosti", "is", null)
      .lte("datum_zapadlosti", cutoffStr);

    if (plErr) {
      napake.push(`klub ${nav.klub_id}: ${plErr.message}`);
      continue;
    }
    if (!placila || placila.length === 0) continue;

    for (const p of placila as any[]) {
      const clan  = p.clani;
      const klub  = p.klubi;
      const email = clan?.email;
      if (!email || !email.includes("@")) continue;

      // Idempotency check: already sent today for this payment?
      const { data: alreadySent } = await supabase
        .from("opomniki_log")
        .select("id")
        .eq("placilo_id", p.id)
        .eq("clan_email", email)
        .eq("poslan_dan", todayStr)
        .maybeSingle();

      if (alreadySent) continue;

      const rok = p.datum_zapadlosti
        ? new Date(p.datum_zapadlosti).toLocaleDateString("sl-SI", { day: "2-digit", month: "2-digit", year: "numeric" })
        : "—";

      const znesek = Number(p.znesek).toLocaleString("sl-SI", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

      const besedilo = nav.besedilo
        .replaceAll("{ime}", clan.ime ?? "")
        .replaceAll("{priimek}", clan.priimek ?? "")
        .replaceAll("{znesek}", znesek)
        .replaceAll("{rok}", rok)
        .replaceAll("{namen}", p.namen ?? "članarina")
        .replaceAll("{klub}", klub?.ime ?? "Klub");

      const { error: sendErr } = await resend.emails.send({
        from: `${klub?.ime ?? "Klubis"} <${fromEmail}>`,
        to: email,
        subject: nav.predmet,
        text: besedilo,
        html: besedilo.replace(/\n/g, "<br>"),
      });

      if (sendErr) {
        napake.push(`${email}: ${sendErr.message}`);
        continue;
      }

      // Record in log
      await supabase.from("opomniki_log").insert({
        klub_id:    nav.klub_id,
        placilo_id: p.id,
        clan_email: email,
        poslan_dan: todayStr,
      });

      skupajPoslano++;
    }
  }

  await logEvent(
    "cron_result",
    "/api/cron/opomniki",
    `Opomniki: ${skupajPoslano} poslano, ${napake.length} napak`,
    { skupajPoslano, napake }
  );

  return NextResponse.json({ poslano: skupajPoslano, napake });
}
