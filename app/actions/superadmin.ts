"use server";

import { revalidatePath } from "next/cache";
import { randomBytes } from "crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { logEvent } from "@/lib/superadmin-log";
import { sendMail } from "@/lib/mailer";
import { leadApprovedHtml } from "@/lib/emails/lead-approved";

async function assertSuperadmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const allowed = (process.env.SUPERADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (!user || !allowed.includes(user.email?.toLowerCase() ?? "")) {
    throw new Error("Forbidden");
  }
}

// ─── Stats ───────────────────────────────────────────────────────────────────

export interface SuperadminStats {
  totalKlubi: number;
  totalClani: number;
  pendingLeadi: number;
  skupajPrihodek: number;
}

export async function fetchSuperadminStats(): Promise<SuperadminStats> {
  const admin = createAdminClient();

  const [klubiRes, claniRes, leadiRes, placilaRes] = await Promise.all([
    admin.from("klubi").select("*", { count: "exact", head: true }),
    admin.from("clani").select("*", { count: "exact", head: true }),
    admin.from("leads").select("*", { count: "exact", head: true }).eq("status", "pending"),
    admin.from("placila").select("znesek").eq("status", "placano"),
  ]);

  const skupajPrihodek = (placilaRes.data ?? []).reduce(
    (sum, r) => sum + (Number(r.znesek) || 0),
    0
  );

  return {
    totalKlubi: klubiRes.count ?? 0,
    totalClani: claniRes.count ?? 0,
    pendingLeadi: leadiRes.count ?? 0,
    skupajPrihodek,
  };
}

// ─── Activity feed ────────────────────────────────────────────────────────────

export interface ActivityEvent {
  id: string;
  tip: "klub" | "lead";
  opis: string;
  created_at: string;
}

export async function fetchRecentActivity(limit = 10): Promise<ActivityEvent[]> {
  const admin = createAdminClient();

  const [klubiRes, leadiRes] = await Promise.all([
    admin.from("klubi").select("id, ime, created_at").order("created_at", { ascending: false }).limit(5),
    admin.from("leads").select("id, ime, priimek, ime_kluba, status, created_at").order("created_at", { ascending: false }).limit(5),
  ]);

  const events: ActivityEvent[] = [
    ...(klubiRes.data ?? []).map((k) => ({
      id: k.id,
      tip: "klub" as const,
      opis: `Nov klub: ${k.ime}`,
      created_at: k.created_at,
    })),
    ...(leadiRes.data ?? []).map((l) => ({
      id: l.id,
      tip: "lead" as const,
      opis: `Lead ${l.status}: ${l.ime} ${l.priimek} (${l.ime_kluba})`,
      created_at: l.created_at,
    })),
  ];

  return events
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, limit);
}

// ─── Leads ───────────────────────────────────────────────────────────────────

export interface Lead {
  id: string;
  email: string;
  ime: string;
  priimek: string;
  ime_kluba: string;
  telefon: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  approved_at: string | null;
  confirmed_at: string | null;
  rejected_at: string | null;
}

export async function fetchAllLeads(statusFilter?: string): Promise<Lead[]> {
  const admin = createAdminClient();
  let q = admin
    .from("leads")
    .select("id, email, ime, priimek, ime_kluba, telefon, status, notes, created_at, approved_at, confirmed_at, rejected_at")
    .order("created_at", { ascending: false });
  if (statusFilter && statusFilter !== "vsi") {
    q = q.eq("status", statusFilter);
  }
  const { data } = await q;
  return (data ?? []) as Lead[];
}

export async function approveLead(leadId: string) {
  await assertSuperadmin();

  const admin = createAdminClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

  const { data: lead } = await admin
    .from("leads")
    .select("id, email, ime, priimek, ime_kluba, status")
    .eq("id", leadId)
    .single();

  if (!lead || lead.status !== "pending") {
    throw new Error("Lead ni v stanju 'pending'.");
  }

  const userConfirmToken = randomBytes(24).toString("hex");

  await admin
    .from("leads")
    .update({
      status: "approved",
      approved_at: new Date().toISOString(),
      user_confirm_token: userConfirmToken,
    })
    .eq("id", leadId);

  const confirmUrl = `${appUrl}/api/leads/potrdi?token=${userConfirmToken}`;
  const html = leadApprovedHtml(lead.ime, lead.ime_kluba, confirmUrl);

  const mailResult = await sendMail({
    to: lead.email,
    subject: "Vaša prijava je odobrena — potrdite email",
    html,
  });

  await logEvent(
    "lead_event",
    "superadmin",
    `Prijava odobrena: ${lead.ime_kluba} (${lead.email})`,
    { lead_id: leadId, mail_ok: mailResult.ok }
  );

  if (!mailResult.ok) {
    throw new Error(`Lead odobren, a mail ni bil poslan: ${mailResult.error}`);
  }

  revalidatePath("/superadmin/leadi");
  revalidatePath("/superadmin");
}

export async function rejectLead(leadId: string, notes?: string) {
  await assertSuperadmin();

  const admin = createAdminClient();

  const { data: lead } = await admin
    .from("leads")
    .select("id, email, ime_kluba, status")
    .eq("id", leadId)
    .single();

  if (!lead || lead.status !== "pending") {
    throw new Error("Lead ni v stanju 'pending'.");
  }

  await admin
    .from("leads")
    .update({
      status: "rejected",
      rejected_at: new Date().toISOString(),
      ...(notes ? { notes } : {}),
    })
    .eq("id", leadId);

  await logEvent(
    "lead_event",
    "superadmin",
    `Prijava zavrnjena: ${lead.ime_kluba} (${lead.email})`,
    { lead_id: leadId }
  );

  revalidatePath("/superadmin/leadi");
  revalidatePath("/superadmin");
}

export async function updateLeadNotes(leadId: string, notes: string) {
  await assertSuperadmin();
  const admin = createAdminClient();
  await admin.from("leads").update({ notes }).eq("id", leadId);
  revalidatePath("/superadmin/leadi");
}

// ─── Clubs ───────────────────────────────────────────────────────────────────

export interface KlubRow {
  id: string;
  ime: string;
  email: string | null;
  created_at: string;
  steviloCLanov: number;
  steviloPLacil: number;
}

export async function fetchAllKlubi(): Promise<KlubRow[]> {
  const admin = createAdminClient();

  const [klubiRes, claniRes, placilaRes] = await Promise.all([
    admin.from("klubi").select("id, ime, email, created_at").order("created_at", { ascending: false }),
    admin.from("clani").select("klub_id"),
    admin.from("placila").select("klub_id"),
  ]);

  const claniMap = new Map<string, number>();
  for (const c of claniRes.data ?? []) {
    claniMap.set(c.klub_id, (claniMap.get(c.klub_id) ?? 0) + 1);
  }
  const placilaMap = new Map<string, number>();
  for (const p of placilaRes.data ?? []) {
    placilaMap.set(p.klub_id, (placilaMap.get(p.klub_id) ?? 0) + 1);
  }

  return (klubiRes.data ?? []).map((k) => ({
    id: k.id,
    ime: k.ime,
    email: k.email,
    created_at: k.created_at,
    steviloCLanov: claniMap.get(k.id) ?? 0,
    steviloPLacil: placilaMap.get(k.id) ?? 0,
  }));
}

// ─── Logs ────────────────────────────────────────────────────────────────────

export interface SuperadminLogRow {
  id: string;
  tip: string;
  izvor: string;
  sporocilo: string;
  podatki: Record<string, unknown> | null;
  created_at: string;
}

export async function fetchSuperadminLogs(limit = 200): Promise<SuperadminLogRow[]> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("superadmin_log")
    .select("id, tip, izvor, sporocilo, podatki, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as SuperadminLogRow[];
}

// ─── Email test ───────────────────────────────────────────────────────────────

export async function sendTestEmail(
  _prevState: { ok: boolean; error?: string } | null,
  formData: FormData
): Promise<{ ok: boolean; error?: string }> {
  await assertSuperadmin();

  const to = (formData.get("to") as string | null)?.trim();
  if (!to || !to.includes("@")) {
    return { ok: false, error: "Neveljaven email naslov." };
  }

  const result = await sendMail({
    to,
    subject: "Test email — klubis.si superadmin",
    html: `<p>Ta email je bil poslan kot test iz <strong>klubis.si superadmin</strong> panela.</p><p style="color:#94a3b8;font-size:12px;">Čas: ${new Date().toISOString()}</p>`,
  });

  return result.ok ? { ok: true } : { ok: false, error: result.error };
}
