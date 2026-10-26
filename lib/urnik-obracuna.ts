/**
 * Urnik samodejnega obračunavanja — kdaj se tip članarine obračuna.
 *
 * Brez odvisnosti od strežnika, ker ga uporabljata oba: dnevni cron
 * (lib/ponavljajoca.ts) in nastavitve v brskalniku, ki prikažejo datum
 * naslednjega obračuna. Tako prikazani datum ne more odstopati od dneva,
 * ko cron dejansko pošlje plačila.
 */

export interface TipZaUrnik {
  obdobje: string; // mesecno | dvomesecno | polletno | letno
  dan_v_mesecu: number;
  mesec_v_letu: number;
  /** Meseci (1–12), v katerih se članarina plačuje; prazno/NULL = vsi. */
  meseci?: number[] | null;
}

/** Ura (UTC), ob kateri teče dnevni cron — mora se ujemati z vercel.json ("0 7 * * *"). */
export const CRON_URA_UTC = 7;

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

/**
 * Oznaka obdobja za idempotenco: mesečno in dvomesečno → 2026-09, polletno → 2026-H2, letno → 2026.
 * Dvomesečna uporabi mesec obračuna — vsak obračun pade v drug mesec, zato je oznaka enolična.
 */
export function oznakaObdobja(obdobje: string, leto: number, mesec: number): string {
  if (obdobje === "letno") return String(leto);
  if (obdobje === "polletno") return `${leto}-H${mesec <= 6 ? 1 : 2}`;
  return `${leto}-${String(mesec).padStart(2, "0")}`;
}

/** Dvomesečna članarina: začetni mesec in nato vsak drugi (npr. sep → nov → jan → …). */
export function seObracunaDvomesecno(zacetniMesec: number, mesec: number): boolean {
  return (mesec - zacetniMesec + 12) % 2 === 0;
}

/** Ali se ta tip članarine obračuna na današnji dan? */
export function seObracunaDanes(tip: TipZaUrnik, leto: number, mesec: number, dan: number): boolean {
  if (tip.dan_v_mesecu !== dan) return false;
  if (tip.obdobje === "mesecno") return true;
  if (tip.obdobje === "dvomesecno") return seObracunaDvomesecno(tip.mesec_v_letu, mesec);
  if (tip.obdobje === "letno") return mesec === tip.mesec_v_letu;
  if (tip.obdobje === "polletno") {
    const drugi = ((tip.mesec_v_letu + 5) % 12) + 1; // +6 mesecev, ovito v 1–12
    return mesec === tip.mesec_v_letu || mesec === drugi;
  }
  return false;
}

/** Ali je današnji (ljubljanski) cron že tekel? Po polnoči v Ljubljani, a pred polnočjo UTC, še ni. */
export function danasnjiCronZeTekel(now: Date = new Date()): boolean {
  const utcIso = now.toISOString().slice(0, 10);
  return danesLjubljana(now).iso === utcIso && now.getUTCHours() >= CRON_URA_UTC;
}

export interface NaslednjiObracun {
  /** Datum naslednjega obračuna (YYYY-MM-DD) ali null, če ga po urniku ni. */
  datum: string | null;
  /** Danes bi bil dan obračuna, a je cron že tekel — nastavitev velja šele za naslednjič. */
  danesZamujeno: boolean;
}

/**
 * Prvi dan, ko bo cron ta tip obračunal. Upošteva izbrane mesece tipa
 * (cron v drugih mesecih nikomur ne obračuna), ne pa izjem posameznih članov.
 */
export function naslednjiObracun(tip: TipZaUrnik, now: Date = new Date()): NaslednjiObracun {
  const { leto, mesec, dan } = danesLjubljana(now);
  const meseci = tip.meseci && tip.meseci.length > 0 ? tip.meseci : null;
  const velja = (l: number, m: number, d: number) =>
    seObracunaDanes(tip, l, m, d) && (!meseci || meseci.includes(m));

  const zeTekel = danasnjiCronZeTekel(now);
  const danesZamujeno = zeTekel && velja(leto, mesec, dan);

  // Leto in en dan dovolj pokrijeta vsako obdobje, tudi letno.
  const dt = new Date(Date.UTC(leto, mesec - 1, dan));
  for (let i = zeTekel ? 1 : 0; i <= 366; i++) {
    const d = new Date(dt);
    d.setUTCDate(dt.getUTCDate() + i);
    if (velja(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())) {
      return { datum: d.toISOString().slice(0, 10), danesZamujeno };
    }
  }
  return { datum: null, danesZamujeno };
}

/** 2026-11-05 → "05. 11. 2026" */
export function formatDatumSl(iso: string): string {
  const [l, m, d] = iso.split("-");
  return `${d}. ${m}. ${l}`;
}

/** Ura crona po ljubljanskem času ("09:00" poleti, "08:00" pozimi). */
export function uraCronaLjubljana(now: Date = new Date()): string {
  const { leto, mesec, dan } = danesLjubljana(now);
  return new Intl.DateTimeFormat("sl-SI", {
    timeZone: "Europe/Ljubljana",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(Date.UTC(leto, mesec - 1, dan, CRON_URA_UTC)));
}
