/**
 * Urnik samodejnega obračunavanja — kdaj se tip članarine obračuna.
 *
 * Brez odvisnosti od strežnika, da ga lahko poleg dnevnega crona
 * (lib/ponavljajoca.ts) uporablja tudi brskalnik.
 */

export interface TipZaUrnik {
  obdobje: string; // mesecno | dvomesecno | polletno | letno
  dan_v_mesecu: number;
  mesec_v_letu: number;
  /** Meseci (1–12), v katerih se članarina plačuje; prazno/NULL = vsi. */
  meseci?: number[] | null;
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
