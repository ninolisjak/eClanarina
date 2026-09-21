"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import { placilaTag } from "@/lib/supabase/cache";
import { razcleniCamt, normalizirajSklicIzIzpiska } from "@/lib/camt";

/**
 * Uvoz bančnega izpiska (camt.053) in povezovanje prilivov s plačili članov.
 *
 * Postopek: blagajnik v spletni banki prenese izpisek → naloži ga sem →
 * sistem po sklicu predlaga ujemanja → blagajnik jih potrdi.
 * Nič se ne označi kot plačano brez potrditve.
 */

const ODPRTI_STATUSI = ["neplacano", "zapadlo", "delno"];

function osvezi(klubId: string) {
  revalidatePath("/dashboard/placila");
  revalidatePath("/dashboard/placila/izpiski");
  revalidatePath("/dashboard");
  revalidateTag(placilaTag(klubId));
}

export interface UvozRezultat {
  napaka?: string;
  /** Koliko prilivov je bilo prebranih iz datoteke. */
  prebrano?: number;
  /** Koliko jih je bilo novih (ostali so bili uvoženi že prej). */
  novih?: number;
  /** Koliko novih je sistem samodejno povezal s plačilom. */
  ujetih?: number;
  /** Koliko prilivov nima ujemanja in potrebuje pregled. */
  nepojasnjenih?: number;
  /** Opozorilo, če IBAN izpiska ni IBAN kluba. */
  opozorilo?: string;
}

export async function uvoziIzpisek(xml: string, imeDatoteke: string): Promise<UvozRezultat> {
  const supabase = await createClient();
  const klubId = await getKlubId();

  if (!xml || xml.trim().length === 0) return { napaka: "Datoteka je prazna." };

  let izpisek;
  try {
    izpisek = razcleniCamt(xml);
  } catch (err) {
    return { napaka: err instanceof Error ? err.message : "Izpiska ni bilo mogoče prebrati." };
  }

  if (izpisek.transakcije.length === 0) {
    return { napaka: "V izpisku ni nobenega priliva — morda datoteka zajema le odlive." };
  }

  // Opozorilo, če je nekdo naložil izpisek napačnega računa.
  let opozorilo: string | undefined;
  const { data: klubRaw } = await supabase.from("klubi").select("iban").eq("id", klubId).maybeSingle();
  const klubIban = (klubRaw as { iban: string | null } | null)?.iban?.replace(/\s+/g, "").toUpperCase();
  const izpiskaIban = izpisek.iban?.replace(/\s+/g, "").toUpperCase();
  if (klubIban && izpiskaIban && klubIban !== izpiskaIban) {
    opozorilo = `Izpisek je za račun ${izpisek.iban}, klub pa ima nastavljen drug IBAN. Preverite, ali ste naložili pravo datoteko.`;
  }

  // Kaj je iz tega izpiska že v bazi (ponoven uvoz iste datoteke ne podvaja).
  const kljuci = izpisek.transakcije.map((t) => t.kljuc);
  const { data: obstojeceRaw } = await supabase
    .from("banka_transakcije")
    .select("kljuc")
    .eq("klub_id", klubId)
    .in("kljuc", kljuci);
  const zeUvozeni = new Set(((obstojeceRaw ?? []) as { kljuc: string }[]).map((r) => r.kljuc));

  const nove = izpisek.transakcije.filter((t) => !zeUvozeni.has(t.kljuc));
  if (nove.length === 0) {
    return {
      prebrano: izpisek.transakcije.length,
      novih: 0,
      ujetih: 0,
      nepojasnjenih: 0,
      opozorilo,
    };
  }

  // Odprta plačila kluba — po njih iščemo ujemanje sklica.
  const { data: placilaRaw } = await supabase
    .from("placila")
    .select("id, znesek, sklic, status")
    .eq("klub_id", klubId)
    .in("status", ODPRTI_STATUSI);

  const poSklicu = new Map<string, { id: string; znesek: number }>();
  for (const p of (placilaRaw ?? []) as { id: string; znesek: number; sklic: string | null }[]) {
    const k = normalizirajSklicIzIzpiska(p.sklic);
    // Če bi bil isti sklic na dveh odprtih plačilih, ga raje ne ujamemo samodejno.
    if (!k) continue;
    if (poSklicu.has(k)) poSklicu.delete(k);
    else poSklicu.set(k, { id: p.id, znesek: Number(p.znesek) });
  }

  let ujetih = 0;
  const vrstice = nove.map((t) => {
    const zadetek = t.sklic ? poSklicu.get(t.sklic) : undefined;
    if (zadetek) ujetih++;
    return {
      klub_id: klubId,
      kljuc: t.kljuc,
      datum: t.datum,
      znesek: t.znesek,
      valuta: t.valuta,
      sklic: t.sklic,
      placnik: t.placnik,
      opis: t.opis,
      placilo_id: zadetek?.id ?? null,
      status: "nepojasnjeno",
      izpisek_ime: imeDatoteke.slice(0, 200),
    };
  });

  const { error } = await supabase
    .from("banka_transakcije")
    .upsert(vrstice, { onConflict: "klub_id,kljuc", ignoreDuplicates: true });

  if (error) return { napaka: error.message };

  osvezi(klubId);
  return {
    prebrano: izpisek.transakcije.length,
    novih: nove.length,
    ujetih,
    nepojasnjenih: nove.length - ujetih,
    opozorilo,
  };
}

/**
 * Potrdi izbrane transakcije: pripadajoča plačila označi kot plačana
 * (oz. delno plačana, če je nakazani znesek nižji od računa).
 */
export async function potrdiTransakcije(ids: string[]): Promise<{ napaka?: string; potrjeno?: number }> {
  if (ids.length === 0) return { potrjeno: 0 };

  const supabase = await createClient();
  const klubId = await getKlubId();

  const { data: transRaw, error: transErr } = await supabase
    .from("banka_transakcije")
    .select("id, znesek, datum, placilo_id")
    .eq("klub_id", klubId)
    .in("id", ids);

  if (transErr) return { napaka: transErr.message };
  const trans = (transRaw ?? []) as { id: string; znesek: number; datum: string; placilo_id: string | null }[];

  const povezane = trans.filter((t) => t.placilo_id);
  if (povezane.length === 0) return { napaka: "Izbrane transakcije nimajo povezanega plačila." };

  const { data: placilaRaw } = await supabase
    .from("placila")
    .select("id, znesek")
    .eq("klub_id", klubId)
    .in("id", povezane.map((t) => t.placilo_id as string));
  const zneski = new Map(
    ((placilaRaw ?? []) as { id: string; znesek: number }[]).map((p) => [p.id, Number(p.znesek)]),
  );

  let potrjeno = 0;
  for (const t of povezane) {
    const racun = zneski.get(t.placilo_id as string);
    if (racun === undefined) continue;

    // Nakazilo, nižje od računa, pomeni delno plačilo — ne zapremo ga v celoti.
    const status = Number(t.znesek) + 0.005 >= racun ? "placano" : "delno";

    const { error: updErr } = await supabase
      .from("placila")
      .update({ status, datum_placila: t.datum })
      .eq("id", t.placilo_id as string)
      .eq("klub_id", klubId);
    if (updErr) continue;

    await supabase
      .from("banka_transakcije")
      .update({ status: "ujeto" })
      .eq("id", t.id)
      .eq("klub_id", klubId);

    potrjeno++;
  }

  osvezi(klubId);
  return { potrjeno };
}

/** Ročno poveže priliv s plačilom (ko sklic manjka ali je napačen). */
export async function poveziTransakcijo(transakcijaId: string, placiloId: string) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase
    .from("banka_transakcije")
    .update({ placilo_id: placiloId || null })
    .eq("id", transakcijaId)
    .eq("klub_id", klubId);

  if (error) return { napaka: error.message };
  osvezi(klubId);
  return {};
}

/** Označi priliv kot nepomemben (npr. donacija, vračilo) — ne prikazuje se več. */
export async function prezriTransakcijo(transakcijaId: string, prezri: boolean) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase
    .from("banka_transakcije")
    .update({ status: prezri ? "prezrto" : "nepojasnjeno" })
    .eq("id", transakcijaId)
    .eq("klub_id", klubId);

  if (error) return { napaka: error.message };
  osvezi(klubId);
  return {};
}
