import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { logEvent } from "@/lib/superadmin-log";
import { sendMail } from "@/lib/mailer";
import { generirajUpnQrPng } from "@/lib/upn-server";
import { upnEmailHtml } from "@/lib/emails/upn";
import { obracunajPonavljajoca } from "@/lib/ponavljajoca";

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

  // Use service role to bypass RLS — cron has no user session
  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().slice(0, 10);

  // 1. Samodejno obračunamo ponavljajoče se članarine, ki so danes na vrsti
  //    (ustvari plačila + pošlje UPN QR kodo članom).
  const obracun = await obracunajPonavljajoca(supabase);
  if (obracun.ustvarjeno > 0 || obracun.napake.length > 0) {
    await logEvent(
      obracun.napake.length > 0 ? "api_error" : "cron_result",
      "/api/cron/opomniki",
      `Ponavljajoče članarine: ${obracun.ustvarjeno} ustvarjenih, ${obracun.poslano} poslanih`,
      { ...obracun },
    );
  }

  // 2. Plačila s pretečenim rokom označimo kot zapadla (neodvisno od nastavitev opomnikov)
  const { data: zapadlaRaw, error: zapErr } = await supabase
    .from("placila")
    .update({ status: "zapadlo" })
    .eq("status", "neplacano")
    .lt("datum_zapadlosti", todayStr)
    .select("id");
  const zapadlihPosodobljenih = zapErr ? 0 : (zapadlaRaw?.length ?? 0);
  if (zapErr) {
    await logEvent("api_error", "/api/cron/opomniki", "Posodabljanje zapadlih plačil ni uspelo", { napaka: zapErr.message });
  }

  // 3. Load all active reminder configs
  const { data: nastavitve, error: navErr } = await supabase
    .from("opomniki_nastavitve")
    .select("klub_id, dni_pred, poslji_zapadle, predmet, besedilo")
    .eq("aktiven", true);

  if (navErr) {
    return NextResponse.json({ error: navErr.message }, { status: 500 });
  }
  if (!nastavitve || nastavitve.length === 0) {
    return NextResponse.json({ poslano: 0, zapadlihPosodobljenih, obracun, info: "Ni aktivnih konfiguracij" });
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
      .select("id, znesek, namen, sklic, datum_zapadlosti, clani(ime, priimek, email), klubi(ime, iban, naslov, posta)")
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
      const namen = p.namen ?? "Članarina";
      const imeKluba = klub?.ime ?? "Klub";

      const besedilo = nav.besedilo
        .replaceAll("{ime}", clan.ime ?? "")
        .replaceAll("{priimek}", clan.priimek ?? "")
        .replaceAll("{znesek}", znesek)
        .replaceAll("{rok}", rok)
        .replaceAll("{namen}", namen)
        .replaceAll("{klub}", imeKluba);

      let html = besedilo.replace(/\n/g, "<br>");
      const attachments: { filename: string; content: Buffer; cid?: string }[] = [];

      // Če ima klub nastavljen IBAN, priložimo UPN QR kodo in podatke za plačilo
      if (klub?.iban) {
        try {
          const qrPng = await generirajUpnQrPng({
            imePlacnika: `${clan.ime ?? ""} ${clan.priimek ?? ""}`.trim(),
            imePrejemnika: imeKluba,
            ulicaPrejemnika: klub.naslov,
            krajPrejemnika: klub.posta,
            iban: klub.iban,
            znesek: Number(p.znesek),
            namen,
            sklic: p.sklic,
            rokPlacila: p.datum_zapadlosti,
          });
          attachments.push({ filename: "upn-qr.png", content: qrPng, cid: "upnqr" });
          html = upnEmailHtml({
            imeClana: clan.ime ?? "",
            imeKluba,
            iban: klub.iban,
            sklic: p.sklic,
            znesek: Number(p.znesek),
            namen,
            rok: p.datum_zapadlosti,
            qrCid: "upnqr",
            uvod: besedilo,
          });
        } catch (err) {
          // če generiranje QR kode spodleti (npr. neveljaven IBAN), pošljemo opomnik brez nje
          napake.push(`klub ${nav.klub_id} QR: ${err instanceof Error ? err.message : "napaka"}`);
        }
      }

      const rezultat = await sendMail({
        to: email,
        subject: nav.predmet,
        text: besedilo,
        html,
        attachments,
        fromName: klub?.ime ?? undefined,
      });

      if (!rezultat.ok) {
        napake.push(`${email}: ${rezultat.error}`);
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
    `Opomniki: ${skupajPoslano} poslano, ${napake.length} napak, ${zapadlihPosodobljenih} označenih kot zapadlo`,
    { skupajPoslano, napake, zapadlihPosodobljenih }
  );

  return NextResponse.json({ poslano: skupajPoslano, zapadlihPosodobljenih, obracun, napake });
}
