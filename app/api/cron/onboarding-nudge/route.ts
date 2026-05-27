import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendMail } from "@/lib/mailer";
import { nudgeIbanHtml, nudgeMembersHtml } from "@/lib/emails/onboarding";
import { logEvent } from "@/lib/superadmin-log";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;
  if (!supabaseUrl || !serviceKey || !appUrl) {
    return NextResponse.json({ error: "Env vars missing" }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Day-2 window: clubs created between 2 and 3 days ago (IBAN nudge)
  const day2Start = new Date(today); day2Start.setDate(today.getDate() - 3);
  const day2End   = new Date(today); day2End.setDate(today.getDate() - 2);

  // Day-4 window: clubs created between 4 and 5 days ago (members nudge)
  const day4Start = new Date(today); day4Start.setDate(today.getDate() - 5);
  const day4End   = new Date(today); day4End.setDate(today.getDate() - 4);

  let poslano = 0;
  const napake: string[] = [];

  // --- IBAN nudge (day 2) ---
  const { data: brezIban } = await supabase
    .from("klubi")
    .select("id, ime, email, created_at")
    .is("iban", null)
    .gte("created_at", day2Start.toISOString())
    .lt("created_at", day2End.toISOString());

  for (const klub of brezIban ?? []) {
    if (!klub.email) continue;

    const { data: alreadySent } = await supabase
      .from("onboarding_nudge_log")
      .select("id")
      .eq("klub_id", klub.id)
      .eq("tip", "iban")
      .maybeSingle();
    if (alreadySent) continue;

    // Get admin's name from profili
    const { data: profil } = await supabase
      .from("profili")
      .select("ime")
      .eq("klub_id", klub.id)
      .eq("vloga", "admin")
      .maybeSingle();
    const ime = profil?.ime ?? "tam";

    const result = await sendMail({
      to: klub.email,
      subject: `${klub.ime}: dodajte TRR za UPN QR kode`,
      html: nudgeIbanHtml(ime, klub.ime, appUrl),
    });

    if (!result.ok) {
      napake.push(`iban nudge ${klub.email}: ${result.error}`);
      continue;
    }

    await supabase.from("onboarding_nudge_log").insert({ klub_id: klub.id, tip: "iban" });
    poslano++;
  }

  // --- Members nudge (day 4) ---
  const { data: brezClanov } = await supabase
    .from("klubi")
    .select("id, ime, email, created_at")
    .gte("created_at", day4Start.toISOString())
    .lt("created_at", day4End.toISOString());

  for (const klub of brezClanov ?? []) {
    if (!klub.email) continue;

    const { data: alreadySent } = await supabase
      .from("onboarding_nudge_log")
      .select("id")
      .eq("klub_id", klub.id)
      .eq("tip", "members")
      .maybeSingle();
    if (alreadySent) continue;

    // Check if they actually have members
    const { count } = await supabase
      .from("clani")
      .select("id", { count: "exact", head: true })
      .eq("klub_id", klub.id);
    if ((count ?? 0) > 0) continue;

    const { data: profil } = await supabase
      .from("profili")
      .select("ime")
      .eq("klub_id", klub.id)
      .eq("vloga", "admin")
      .maybeSingle();
    const ime = profil?.ime ?? "tam";

    const result = await sendMail({
      to: klub.email,
      subject: `${klub.ime}: dodajte prve člane`,
      html: nudgeMembersHtml(ime, klub.ime, appUrl),
    });

    if (!result.ok) {
      napake.push(`members nudge ${klub.email}: ${result.error}`);
      continue;
    }

    await supabase.from("onboarding_nudge_log").insert({ klub_id: klub.id, tip: "members" });
    poslano++;
  }

  await logEvent(
    "cron_result",
    "/api/cron/onboarding-nudge",
    `Onboarding nudge: ${poslano} poslano, ${napake.length} napak`,
    { poslano, napake }
  );

  return NextResponse.json({ poslano, napake });
}
