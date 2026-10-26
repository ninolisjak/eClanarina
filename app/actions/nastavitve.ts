"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getKlubId } from "@/lib/supabase/queries";
import { klubTag, tipiTag } from "@/lib/supabase/cache";

// ---------------------------------------------------------------------------
// Club settings
// ---------------------------------------------------------------------------

export async function posodobiKlub(patch: Record<string, unknown>) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase.from("klubi").update(patch).eq("id", klubId);
  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/nastavitve");
  revalidatePath("/dashboard", "layout");
  revalidateTag(klubTag(klubId));
  return {};
}

// ---------------------------------------------------------------------------
// Membership types
// ---------------------------------------------------------------------------

export interface TipPayload {
  ime: string;
  cena: number;
  obdobje: string;
  opis: string | null;
  /** Samodejno obračunavanje — ustvari plačilo in pošlje UPN QR kodo. */
  samodejno?: boolean;
  /** Dan v mesecu (1–28), ko se članarina obračuna. */
  dan_v_mesecu?: number;
  /** Mesec (1–12) za letne/polletne članarine, pri dvomesečnih prvi mesec obračuna; pri mesečnih se ne uporablja. */
  mesec_v_letu?: number;
  /** Koliko dni po obračunu zapade plačilo. */
  rok_dni?: number;
  /** Ali ob obračunu članu pošljemo e-pošto z UPN QR kodo. */
  poslji_email?: boolean;
  /** Meseci (1–12), v katerih se članarina plačuje. Prazno = vsi meseci. */
  meseci?: number[];
}

const OBDOBJA = new Set(["mesecno", "dvomesecno", "polletno", "letno"]);

/** Preveri in omeji vrednosti samodejnega obračunavanja na dovoljene meje. */
function ocistiTip(p: TipPayload): { podatki: TipPayload; napaka?: string } {
  if (!p.ime?.trim()) return { podatki: p, napaka: "Vnesite ime tipa članarine." };
  if (!Number.isFinite(p.cena) || p.cena < 0) return { podatki: p, napaka: "Znesek mora biti 0 ali več." };
  if (!OBDOBJA.has(p.obdobje)) return { podatki: p, napaka: "Neveljavno obdobje." };

  const omeji = (v: number | undefined, min: number, max: number, privzeto: number) =>
    Number.isFinite(v) ? Math.min(max, Math.max(min, Math.trunc(v as number))) : privzeto;

  // Meseci: obdržimo samo veljavne (1–12), brez podvojitev, urejene.
  const meseci = Array.isArray(p.meseci)
    ? Array.from(new Set(p.meseci.filter((m) => Number.isInteger(m) && m >= 1 && m <= 12))).sort((a, b) => a - b)
    : [];
  const vsiMeseci = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  return {
    podatki: {
      meseci: meseci.length > 0 ? meseci : vsiMeseci,
      ime: p.ime.trim(),
      cena: Math.round(p.cena * 100) / 100,
      obdobje: p.obdobje,
      opis: p.opis?.trim() || null,
      samodejno: !!p.samodejno,
      dan_v_mesecu: omeji(p.dan_v_mesecu, 1, 28, 1),
      mesec_v_letu: omeji(p.mesec_v_letu, 1, 12, 9),
      rok_dni: omeji(p.rok_dni, 0, 90, 14),
      poslji_email: p.poslji_email !== false,
    },
  };
}

export async function dodajTipClanarine(payload: TipPayload) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { podatki, napaka: validacija } = ocistiTip(payload);
  if (validacija) return { napaka: validacija };

  const { error } = await supabase
    .from("tipi_clanarin")
    .insert({ ...podatki, klub_id: klubId });

  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/nastavitve");
  revalidateTag(tipiTag(klubId));
  return {};
}

export async function urediTipClanarine(tipId: string, payload: TipPayload) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { podatki, napaka: validacija } = ocistiTip(payload);
  if (validacija) return { napaka: validacija };

  const { error } = await supabase
    .from("tipi_clanarin")
    .update(podatki)
    .eq("id", tipId)
    .eq("klub_id", klubId);

  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/nastavitve");
  revalidateTag(tipiTag(klubId));
  return {};
}

export async function zbrisiTipClanarine(tipId: string) {
  const supabase = await createClient();
  const klubId = await getKlubId();

  const { error } = await supabase
    .from("tipi_clanarin")
    .delete()
    .eq("id", tipId)
    .eq("klub_id", klubId);

  if (error) return { napaka: error.message };

  revalidatePath("/dashboard/nastavitve");
  revalidateTag(tipiTag(klubId));
  return {};
}
