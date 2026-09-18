/**
 * Pomožne funkcije za IBAN (TRR) — normalizacija, prikaz in preverjanje.
 *
 * UPN QR standard zahteva IBAN brez presledkov; v obrazcih pa ga prikazujemo
 * v skupinah po 4 znake (SI56 0201 0001 2345 678), kot so ga člani vajeni.
 */

/** Odstrani presledke in druge ločila, pretvori v velike črke. */
export function normalizirajIban(iban: string | null | undefined): string {
  return (iban ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Prikaz v skupinah po 4 znake: SI56 0201 0001 2345 678 */
export function formatirajIban(iban: string | null | undefined): string {
  return normalizirajIban(iban).replace(/(.{4})/g, "$1 ").trim();
}

/** Kontrola po ISO 7064 (mod 97-10). */
function mod97Veljaven(iban: string): boolean {
  const premaknjen = iban.slice(4) + iban.slice(0, 4);
  const stevilke = premaknjen.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let ostanek = 0;
  for (const ch of stevilke) {
    ostanek = (ostanek * 10 + Number(ch)) % 97;
  }
  return ostanek === 1;
}

/**
 * Vrne opis napake v slovenščini ali null, če je IBAN veljaven.
 * Sprejme IBAN s presledki ali brez.
 */
export function preveriIban(iban: string | null | undefined): string | null {
  const v = normalizirajIban(iban);
  if (!v) return "Vnesite IBAN.";
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(v)) {
    return "IBAN ima napačno obliko (primer: SI56 0201 0001 2345 678).";
  }
  if (v.startsWith("SI") && v.length !== 19) {
    return "Slovenski IBAN ima 19 znakov: SI56 in 15 številk.";
  }
  if (!mod97Veljaven(v)) {
    return "IBAN ni veljaven — kontrolna številka se ne ujema. Preverite, ali ste ga prepisali pravilno.";
  }
  return null;
}

export function jeIbanVeljaven(iban: string | null | undefined): boolean {
  return preveriIban(iban) === null;
}
