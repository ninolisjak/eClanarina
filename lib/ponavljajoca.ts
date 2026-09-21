import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ocistiUpnBesedilo, UPN_MAX } from "./upn";
import { posljiUpnNalog, type UpnKlubZaPosiljanje } from "./upn-posiljanje";

/**
 * Samodejno obračunavanje ponavljajočih se članarin.
 *
 * Vsak tip članarine lahko ima vklopljeno samodejno obračunavanje z dnevom
 * v mesecu. Ko dnevni cron ugotovi, da je danes ta dan, ustvari plačilo za
 * vsakega aktivnega člana s tem tipom in mu (neobvezno) pošlje UPN QR kodo.
 *
 * Podvajanje preprečuje oznaka obdobja ('2026-09') skupaj z unikatnim
 * indeksom (clan_id, tip_clanarine_id, obdobje) — cron lahko teče večkrat.
 */

export interface TipZaObracun {
  id: string;
  klub_id: string;
  ime: string;
  cena: number;
  obdobje: string; // mesecno | polletno | letno
  dan_v_mesecu: number;
  mesec_v_letu: number;
  rok_dni: number;
  poslji_email: boolean;
  /** Meseci (1–12), v katerih se ta članarina plačuje. */
  meseci: number[] | null;
}

export interface ClanZaObracun {
  id: string;
  /** Lastni meseci plačevanja; NULL = velja nastavitev tipa članarine. */
  meseci_clanarine: number[] | null;
  clanarina_pavzirana: boolean | null;
  clanarina_pavza_do: string | null;
}

export interface ObracunRezultat {
  ustvarjeno: number;
  poslano: number;
  preskoceno: number;
  /** Koliko članov je bilo izpuščenih zaradi pavze ali izbranih mesecev. */
  izpuscenih: number;
  napake: string[];
}

/** Ali je članarina za tega člana trenutno pavzirana? */
export function jePavziran(clan: ClanZaObracun, danesIso: string): boolean {
  if (!clan.clanarina_pavzirana) return false;
  // Brez končnega datuma pavza velja do preklica.
  if (!clan.clanarina_pavza_do) return true;
  return clan.clanarina_pavza_do >= danesIso;
}

/** Ali se članu ta mesec obračuna članarina (upošteva njegove lastne mesece)? */
export function seMesecObracuna(
  clan: ClanZaObracun,
  tipMeseci: number[] | null,
  mesec: number,
): boolean {
  const meseci = clan.meseci_clanarine ?? tipMeseci;
  if (!meseci || meseci.length === 0) return true; // ni omejitve = vsi meseci
  return meseci.includes(mesec);
}

/** Datum v Ljubljani (ne UTC) — cron teče ob 07:00 UTC, kar je lahko že naslednji dan drugod. */
export function danesLjubljana(now: Date = new Date()): { leto: number; mesec: number; dan: number; iso: string } {
  const deli = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Ljubljana",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now); // "2026-09-21"
  const [leto, mesec, dan] = deli.split("-").map(Number);
  return { leto, mesec, dan, iso: deli };
}

/** Oznaka obdobja za idempotenco: mesečno → 2026-09, polletno → 2026-H2, letno → 2026. */
export function oznakaObdobja(obdobje: string, leto: number, mesec: number): string {
  if (obdobje === "letno") return String(leto);
  if (obdobje === "polletno") return `${leto}-H${mesec <= 6 ? 1 : 2}`;
  return `${leto}-${String(mesec).padStart(2, "0")}`;
}

/** Ali se ta tip članarine obračuna na današnji dan? */
export function seObracunaDanes(tip: TipZaObracun, leto: number, mesec: number, dan: number): boolean {
  if (tip.dan_v_mesecu !== dan) return false;
  if (tip.obdobje === "mesecno") return true;
  if (tip.obdobje === "letno") return mesec === tip.mesec_v_letu;
  if (tip.obdobje === "polletno") {
    const drugi = ((tip.mesec_v_letu + 5) % 12) + 1; // +6 mesecev, ovito v 1–12
    return mesec === tip.mesec_v_letu || mesec === drugi;
  }
  return false;
}

/** Besedilo namena plačila, skrajšano na dolžino, ki jo dovoli UPN standard. */
export function namenZaObdobje(imeTipa: string, obdobje: string, leto: number, mesec: number): string {
  const pripona =
    obdobje === "letno"
      ? String(leto)
      : obdobje === "polletno"
        ? `${mesec <= 6 ? "1." : "2."} polletje ${leto}`
        : `${String(mesec).padStart(2, "0")}/${leto}`;
  return ocistiUpnBesedilo(`${imeTipa} ${pripona}`, UPN_MAX.namen);
}

function datumPlusDni(iso: string, dni: number): string {
  const [l, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(l, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + dni);
  return dt.toISOString().slice(0, 10);
}

/**
 * Obračuna vse tipe članarin, ki so danes na vrsti.
 * `supabase` mora biti odjemalec s service_role (cron nima uporabniške seje).
 */
export async function obracunajPonavljajoca(
  supabase: SupabaseClient,
  now: Date = new Date(),
): Promise<ObracunRezultat> {
  const rezultat: ObracunRezultat = { ustvarjeno: 0, poslano: 0, preskoceno: 0, izpuscenih: 0, napake: [] };
  const { leto, mesec, dan, iso } = danesLjubljana(now);

  // Pavze s pretečenim datumom same ugasnejo — brez tega bi članarina tiho obstala.
  await supabase
    .from("clani")
    .update({ clanarina_pavzirana: false, clanarina_pavza_do: null })
    .eq("clanarina_pavzirana", true)
    .not("clanarina_pavza_do", "is", null)
    .lt("clanarina_pavza_do", iso);

  const { data: tipiRaw, error: tipiErr } = await supabase
    .from("tipi_clanarin")
    .select("id, klub_id, ime, cena, obdobje, dan_v_mesecu, mesec_v_letu, rok_dni, poslji_email, meseci")
    .eq("samodejno", true);

  if (tipiErr) {
    rezultat.napake.push(`branje tipov: ${tipiErr.message}`);
    return rezultat;
  }

  const tipi = ((tipiRaw ?? []) as unknown as TipZaObracun[]).filter((t) =>
    seObracunaDanes(t, leto, mesec, dan),
  );
  if (tipi.length === 0) return rezultat;

  // Klube naložimo enkrat, ne za vsak tip posebej.
  const klubIds = Array.from(new Set(tipi.map((t) => t.klub_id)));
  const { data: klubiRaw } = await supabase
    .from("klubi")
    .select("id, ime, iban, naslov, posta")
    .in("id", klubIds);
  const klubi = new Map<string, UpnKlubZaPosiljanje>(
    ((klubiRaw ?? []) as { id: string; ime: string; iban: string | null; naslov: string | null; posta: string | null }[])
      .map((k) => [k.id, { ime: k.ime, iban: k.iban, naslov: k.naslov, posta: k.posta }]),
  );

  for (const tip of tipi) {
    const obdobjeOznaka = oznakaObdobja(tip.obdobje, leto, mesec);
    const namen = namenZaObdobje(tip.ime, tip.obdobje, leto, mesec);
    const rok = datumPlusDni(iso, tip.rok_dni);

    // Samo aktivni člani — člani v mirovanju ali neaktivni se ne obračunajo.
    const { data: claniRaw, error: claniErr } = await supabase
      .from("clani")
      .select("id, meseci_clanarine, clanarina_pavzirana, clanarina_pavza_do")
      .eq("klub_id", tip.klub_id)
      .eq("tip_clanarine_id", tip.id)
      .eq("status", "aktiven");

    if (claniErr) {
      rezultat.napake.push(`${tip.ime}: ${claniErr.message}`);
      continue;
    }
    const vsiClani = (claniRaw ?? []) as unknown as ClanZaObracun[];
    if (vsiClani.length === 0) continue;

    // Izpustimo pavzirane in tiste, ki ta mesec ne plačujejo.
    const clani = vsiClani.filter(
      (c) => !jePavziran(c, iso) && seMesecObracuna(c, tip.meseci, mesec),
    );
    rezultat.izpuscenih += vsiClani.length - clani.length;
    if (clani.length === 0) continue;

    // Kdo za to obdobje plačilo že ima (npr. cron je danes že tekel).
    const { data: obstojecaRaw } = await supabase
      .from("placila")
      .select("clan_id")
      .eq("tip_clanarine_id", tip.id)
      .eq("obdobje", obdobjeOznaka);
    const zeImajo = new Set(((obstojecaRaw ?? []) as { clan_id: string }[]).map((r) => r.clan_id));

    const vrstice = clani
      .filter((c) => !zeImajo.has(c.id))
      .map((c) => ({
        klub_id: tip.klub_id,
        clan_id: c.id,
        tip_clanarine_id: tip.id,
        obdobje: obdobjeOznaka,
        znesek: Number(tip.cena),
        namen,
        sklic: null, // sprožilec v bazi dodeli SI00 <stevilka>
        datum_zapadlosti: rok,
        datum_placila: null,
        status: "neplacano",
      }));

    rezultat.preskoceno += clani.length - vrstice.length;
    if (vrstice.length === 0) continue;

    // ignoreDuplicates ščiti pred hkratnim drugim zagonom crona.
    const { data: vstavljenaRaw, error: insErr } = await supabase
      .from("placila")
      .upsert(vrstice, { onConflict: "clan_id,tip_clanarine_id,obdobje", ignoreDuplicates: true })
      .select("id, znesek, namen, sklic, datum_zapadlosti, clani(ime, priimek, email)");

    if (insErr) {
      rezultat.napake.push(`${tip.ime}: ${insErr.message}`);
      continue;
    }

    const vstavljena = (vstavljenaRaw ?? []) as unknown as {
      id: string; znesek: number; namen: string | null; sklic: string | null;
      datum_zapadlosti: string | null;
      clani: { ime: string; priimek: string; email: string | null } | null;
    }[];
    rezultat.ustvarjeno += vstavljena.length;

    const klub = klubi.get(tip.klub_id);
    if (!tip.poslji_email || !klub) continue;
    if (!klub.iban) {
      rezultat.napake.push(`${tip.ime}: klub nima IBAN-a, e-pošta ni poslana`);
      continue;
    }

    for (const p of vstavljena) {
      const r = await posljiUpnNalog(p, klub);
      if (r.ok) {
        rezultat.poslano++;
        await supabase
          .from("placila")
          .update({ upn_poslan_at: new Date().toISOString() })
          .eq("id", p.id);
      } else {
        const ime = `${p.clani?.ime ?? ""} ${p.clani?.priimek ?? ""}`.trim() || p.id;
        rezultat.napake.push(`${ime}: ${r.napaka}`);
      }
    }
  }

  return rezultat;
}
