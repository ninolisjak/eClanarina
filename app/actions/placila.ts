"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import { placilaTag } from "@/lib/supabase/cache";
import { preveriSklic } from "@/lib/upn";
import { preveriIban } from "@/lib/iban";
import { generirajUpnQrPng } from "@/lib/upn-server";
import { sendMail, isMailerConfigured } from "@/lib/mailer";
import { upnEmailHtml, upnEmailText, upnEmailSubject } from "@/lib/emails/upn";

export interface PlaciloPayload {
  clan_id: string;
  znesek: number;
  namen: string | null;
  sklic: string | null;
  datum_zapadlosti: string | null;
  datum_placila: string | null;
  status: string;
}

const STATUSI = new Set(["placano", "neplacano", "delno", "zapadlo"]);
const ODPRTI_STATUSI = ["neplacano", "zapadlo", "delno"];

function danesIso(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function ocistiPayload<T extends Partial<PlaciloPayload>>(p: T): T {
  const out: Partial<PlaciloPayload> = { ...p };
  if ("namen" in out) out.namen = out.namen?.trim() || null;
  if ("sklic" in out) {
    const s = (out.sklic ?? "").toUpperCase().replace(/\s+/g, " ").trim();
    out.sklic = s || null;
  }
  if ("datum_zapadlosti" in out) out.datum_zapadlosti = out.datum_zapadlosti || null;
  if ("datum_placila" in out) out.datum_placila = out.datum_placila || null;
  if ("znesek" in out && out.znesek !== undefined) out.znesek = Math.round(Number(out.znesek) * 100) / 100;
  return out as T;
}

function preveriPayload(p: Partial<PlaciloPayload>): string | null {
  if (p.znesek !== undefined) {
    const z = Number(p.znesek);
    if (!Number.isFinite(z) || z <= 0) return "Znesek mora biti večji od 0.";
  }
  if (p.status !== undefined && !STATUSI.has(p.status)) return "Neveljaven status plačila.";
  if (p.sklic) {
    const napaka = preveriSklic(p.sklic);
    if (napaka) return napaka;
  }
  if (p.status === "placano" && !p.datum_placila) return "Pri plačanem plačilu vnesite datum plačila.";
  return null;
}

function osvezi(klubId: string) {
  revalidatePath("/dashboard/placila");
  revalidatePath("/dashboard");
  revalidateTag(placilaTag(klubId));
}

// ---------------------------------------------------------------------------
// CRUD
// ---------------------------------------------------------------------------

export async function dodajPlacilo(payload: PlaciloPayload) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const p = ocistiPayload(payload);
  if (!p.clan_id) return { napaka: "Izberite člana." };
  if (p.status === "placano" && !p.datum_placila) p.datum_placila = danesIso();
  const napaka = preveriPayload(p);
  if (napaka) return { napaka };

  const { error } = await supabase.from("placila").insert({ ...p, klub_id: klubId });
  if (error) return { napaka: error.message };

  osvezi(klubId);
  return {};
}

export async function urediPlacilo(placiloId: string, patch: Partial<PlaciloPayload>) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const p = ocistiPayload(patch);
  if (p.status === "placano" && !p.datum_placila) p.datum_placila = danesIso();
  const napaka = preveriPayload(p);
  if (napaka) return { napaka };

  const { error } = await supabase
    .from("placila")
    .update(p)
    .eq("id", placiloId)
    .eq("klub_id", klubId);

  if (error) return { napaka: error.message };

  osvezi(klubId);
  return {};
}

export async function zbrisiPlacilo(placiloId: string) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase
    .from("placila")
    .delete()
    .eq("id", placiloId)
    .eq("klub_id", klubId);

  if (error) return { napaka: error.message };

  osvezi(klubId);
  return {};
}

/** Hitro označi plačilo kot plačano z današnjim datumom. */
export async function oznaciPlacano(placiloId: string) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase
    .from("placila")
    .update({ status: "placano", datum_placila: danesIso() })
    .eq("id", placiloId)
    .eq("klub_id", klubId);

  if (error) return { napaka: error.message };

  osvezi(klubId);
  return {};
}

// ---------------------------------------------------------------------------
// Množično ustvarjanje članarin
// ---------------------------------------------------------------------------

export interface MnozicnoPayload {
  /** ID tipa članarine ali "vsi" (vsi člani z dodeljenim tipom). */
  tip_id: string;
  namen: string;
  datum_zapadlosti: string | null;
  samo_aktivni: boolean;
  /** Če je podan, prepiše ceno tipa članarine. */
  znesek: number | null;
}

export async function ustvariPlacilaZaVse(input: MnozicnoPayload) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const namen = input.namen.trim();
  if (!namen) return { napaka: "Vnesite namen plačila (npr. »Članarina 2026/27«)." };
  if (input.znesek !== null && (!Number.isFinite(input.znesek) || input.znesek <= 0)) {
    return { napaka: "Znesek mora biti večji od 0." };
  }

  type ClanRow = {
    id: string;
    status: string;
    tip_clanarine_id: string | null;
    tipi_clanarin: { cena: number } | null;
  };

  const { data: claniRaw, error: claniErr } = await supabase
    .from("clani")
    .select("id, status, tip_clanarine_id, tipi_clanarin(cena)")
    .eq("klub_id", klubId);
  if (claniErr) return { napaka: claniErr.message };

  let clani = (claniRaw ?? []) as unknown as ClanRow[];
  if (input.samo_aktivni) clani = clani.filter((c) => c.status === "aktiven");
  if (input.tip_id !== "vsi") clani = clani.filter((c) => c.tip_clanarine_id === input.tip_id);

  // Idempotenca: člane, ki že imajo plačilo s tem namenom, preskočimo.
  const { data: obstojecaRaw, error: obstErr } = await supabase
    .from("placila")
    .select("clan_id")
    .eq("klub_id", klubId)
    .eq("namen", namen);
  if (obstErr) return { napaka: obstErr.message };
  const zeImajo = new Set((obstojecaRaw ?? []).map((r) => (r as { clan_id: string }).clan_id));

  let preskoceno = 0;
  let brezCene = 0;
  const vrstice: Record<string, unknown>[] = [];

  for (const c of clani) {
    if (zeImajo.has(c.id)) { preskoceno++; continue; }
    const znesek = input.znesek ?? (c.tipi_clanarin ? Number(c.tipi_clanarin.cena) : NaN);
    if (!Number.isFinite(znesek) || znesek <= 0) { brezCene++; continue; }
    vrstice.push({
      klub_id: klubId,
      clan_id: c.id,
      znesek: Math.round(znesek * 100) / 100,
      namen,
      sklic: null, // trigger v bazi nastavi SI00 <stevilka>
      datum_zapadlosti: input.datum_zapadlosti || null,
      datum_placila: null,
      status: "neplacano",
    });
  }

  if (vrstice.length > 0) {
    const { error } = await supabase.from("placila").insert(vrstice);
    if (error) return { napaka: error.message };
  }

  osvezi(klubId);
  return { ustvarjeno: vrstice.length, preskoceno, brezCene };
}

// ---------------------------------------------------------------------------
// Pošiljanje UPN po e-pošti
// ---------------------------------------------------------------------------

type PlaciloZaEmail = {
  id: string;
  znesek: number;
  namen: string | null;
  sklic: string | null;
  datum_zapadlosti: string | null;
  status: string;
  upn_poslan_at: string | null;
  clani: { ime: string; priimek: string; email: string | null } | null;
};

type KlubZaEmail = { ime: string; iban: string | null; naslov: string | null; posta: string | null };

const SELECT_ZA_EMAIL =
  "id, znesek, namen, sklic, datum_zapadlosti, status, upn_poslan_at, clani(ime, priimek, email)";

async function posljiEnUpn(p: PlaciloZaEmail, klub: KlubZaEmail): Promise<{ ok: true; email: string } | { ok: false; napaka: string }> {
  const email = p.clani?.email?.trim();
  if (!email || !email.includes("@")) return { ok: false, napaka: "Član nima veljavnega e-poštnega naslova." };
  if (!klub.iban) return { ok: false, napaka: "IBAN kluba ni nastavljen." };

  const imeClana = `${p.clani?.ime ?? ""} ${p.clani?.priimek ?? ""}`.trim();
  const namen = p.namen?.trim() || "Članarina";

  let qrPng: Buffer;
  try {
    qrPng = await generirajUpnQrPng({
      imePlacnika: imeClana,
      imePrejemnika: klub.ime,
      ulicaPrejemnika: klub.naslov,
      krajPrejemnika: klub.posta,
      iban: klub.iban,
      znesek: Number(p.znesek),
      namen,
      sklic: p.sklic,
      rokPlacila: p.datum_zapadlosti,
    });
  } catch (err) {
    return { ok: false, napaka: err instanceof Error ? err.message : "Napaka pri generiranju QR kode." };
  }

  const podatki = {
    imeClana: p.clani?.ime ?? imeClana,
    imeKluba: klub.ime,
    iban: klub.iban,
    sklic: p.sklic,
    znesek: Number(p.znesek),
    namen,
    rok: p.datum_zapadlosti,
    qrCid: "upnqr",
  };

  const rezultat = await sendMail({
    to: email,
    subject: upnEmailSubject(podatki),
    text: upnEmailText(podatki),
    html: upnEmailHtml(podatki),
    attachments: [{ filename: "upn-qr.png", content: qrPng, cid: "upnqr" }],
    fromName: klub.ime || undefined,
  });

  if (!rezultat.ok) return { ok: false, napaka: rezultat.error };
  return { ok: true, email };
}

async function naloziKlub(supabase: Awaited<ReturnType<typeof createClient>>, klubId: string) {
  const { data } = await supabase
    .from("klubi")
    .select("ime, iban, naslov, posta")
    .eq("id", klubId)
    .maybeSingle();
  return (data ?? null) as KlubZaEmail | null;
}

function preveriKlubZaUpn(klub: KlubZaEmail | null): string | null {
  if (!klub) return "Kluba ni mogoče naložiti.";
  if (!klub.iban?.trim()) return "IBAN kluba ni nastavljen. Dodajte ga v Nastavitve → Plačilne informacije.";
  const napaka = preveriIban(klub.iban);
  if (napaka) return `IBAN kluba ni veljaven: ${napaka}`;
  return null;
}

/** Pošlje UPN nalog z QR kodo enemu članu (za izbrano plačilo). */
export async function posljiUpnEmail(placiloId: string): Promise<{ napaka?: string; email?: string }> {
  if (!isMailerConfigured()) return { napaka: "Pošiljanje e-pošte ni nastavljeno (SMTP)." };

  const supabase = await createClient();
  const klubId = await getKlubId();

  const [klub, { data: placiloRaw, error }] = await Promise.all([
    naloziKlub(supabase, klubId),
    supabase.from("placila").select(SELECT_ZA_EMAIL).eq("id", placiloId).eq("klub_id", klubId).maybeSingle(),
  ]);
  if (error) return { napaka: error.message };
  const klubNapaka = preveriKlubZaUpn(klub);
  if (klubNapaka) return { napaka: klubNapaka };
  const placilo = placiloRaw as unknown as PlaciloZaEmail | null;
  if (!placilo) return { napaka: "Plačilo ni najdeno." };

  const r = await posljiEnUpn(placilo, klub!);
  if (!r.ok) return { napaka: r.napaka };

  await supabase.from("placila").update({ upn_poslan_at: new Date().toISOString() }).eq("id", placiloId).eq("klub_id", klubId);
  osvezi(klubId);
  return { email: r.email };
}

export interface PosljiVsemRezultat {
  napaka?: string;
  poslano: number;
  brezEmaila: number;
  zeDanes: number;
  napake: string[];
}

/**
 * Pošlje UPN nalog vsem članom z odprtimi plačili (neplačano / zapadlo / delno).
 * Plačila, za katera je bil UPN poslan že danes, preskoči.
 */
export async function posljiUpnVsem(): Promise<PosljiVsemRezultat> {
  const prazen = { poslano: 0, brezEmaila: 0, zeDanes: 0, napake: [] as string[] };
  if (!isMailerConfigured()) return { ...prazen, napaka: "Pošiljanje e-pošte ni nastavljeno (SMTP)." };

  const supabase = await createClient();
  const klubId = await getKlubId();

  const [klub, { data: placilaRaw, error }] = await Promise.all([
    naloziKlub(supabase, klubId),
    supabase.from("placila").select(SELECT_ZA_EMAIL).eq("klub_id", klubId).in("status", ODPRTI_STATUSI),
  ]);
  if (error) return { ...prazen, napaka: error.message };
  const klubNapaka = preveriKlubZaUpn(klub);
  if (klubNapaka) return { ...prazen, napaka: klubNapaka };

  const danes = danesIso();
  const placila = ((placilaRaw ?? []) as unknown as PlaciloZaEmail[]);
  const zaPoslati: PlaciloZaEmail[] = [];
  const rezultat: PosljiVsemRezultat = { ...prazen };

  for (const p of placila) {
    const email = p.clani?.email?.trim();
    if (!email || !email.includes("@")) { rezultat.brezEmaila++; continue; }
    if (p.upn_poslan_at && p.upn_poslan_at.slice(0, 10) === danes) { rezultat.zeDanes++; continue; }
    zaPoslati.push(p);
  }

  // Pošiljanje po 4 hkrati, da ne preobremenimo SMTP strežnika.
  const SOCASNO = 4;
  let naslednji = 0;
  const delavec = async () => {
    while (naslednji < zaPoslati.length) {
      const p = zaPoslati[naslednji++];
      const r = await posljiEnUpn(p, klub!);
      if (r.ok) {
        rezultat.poslano++;
        await supabase.from("placila").update({ upn_poslan_at: new Date().toISOString() }).eq("id", p.id).eq("klub_id", klubId);
      } else {
        const ime = `${p.clani?.ime ?? ""} ${p.clani?.priimek ?? ""}`.trim() || p.id;
        rezultat.napake.push(`${ime}: ${r.napaka}`);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(SOCASNO, zaPoslati.length) }, delavec));

  osvezi(klubId);
  return rezultat;
}
